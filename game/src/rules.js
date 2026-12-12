// rules.js — keyboard turns and the ordinary encounter. When a beast is close,
// the game does not ask "attack?": it prices five real answers (strike, bait,
// salt, bell, retreat) against the gear you actually carry, and each answer
// ends the encounter differently. That choice is the game.

import { buildWorld, changeThePass, W, H } from './world.js';
import { GEAR } from './data.js';

export function newRun(seed) {
  const world = buildWorld(seed);
  return {
    world, seed,
    region: 0, x: 3, y: 10,
    hp: 12, maxHp: 12, warmth: 20, maxWarmth: 20,
    salt: 0, rations: 2, gear: new Set(),
    turn: 0, kills: 0, spared: 0, choicesMade: 0,
    questDone: false, returning: false, over: null,
    banner: 'THE MOUNTAIN CALLS — cross nine regions, settle the quest, walk home.',
    log: ['You shoulder your pack at the Trailhead Pines.'],
  };
}

export const here = (s) => s.world.regions[s.region];
const dist = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
export const nearestBeast = (s) =>
  here(s).beasts.filter((b) => b.hp > 0).sort((a, b) => dist(a, s) - dist(b, s))[0] || null;

function say(s, line) {
  s.log.push(line);
  if (s.log.length > 5) s.log.shift();
}

export function encounterChoices(s) {
  const beast = nearestBeast(s);
  if (!beast || dist(beast, s) > 3 || s.over) return [];
  const wraith = beast.trait === 'wraith';
  return [
    { key: '1', name: 'STRIKE with your ice-axe',
      detail: wraith ? 'steel passes through it — 0 damage'
                     : `deal 3, ${beast.name} bites back for ${beast.bite}`,
      enabled: true },
    { key: '2', name: 'THROW wolf-bane bait',
      detail: s.gear.has('bait') && s.rations > 0
        ? 'spend 1 ration: it chases bait 3 turns'
        : 'needs bait (Region 2) + a ration',
      enabled: s.gear.has('bait') && s.rations > 0 },
    { key: '3', name: 'LAY A SALT LINE',
      detail: s.gear.has('salt') && s.salt > 0
        ? `spend 1 of ${s.salt} salt: none crosses${wraith ? '; banishes wraith' : ''}`
        : 'needs salt pouch (Region 4)',
      enabled: s.gear.has('salt') && s.salt > 0 },
    { key: '4', name: 'RING THE IRON BELL',
      detail: s.gear.has('bell')
        ? 'all beasts flee 2 turns, all wake'
        : 'needs the iron bell (Region 7)',
      enabled: s.gear.has('bell') },
    { key: '5', name: 'RETREAT uphill',
      detail: 'safe; costs 3 warmth, path stays its',
      enabled: true },
  ];
}

export function choose(s, key) {
  const beast = nearestBeast(s);
  const choice = encounterChoices(s).find((c) => c.key === key);
  if (!beast || !choice || !choice.enabled) return false;
  s.choicesMade++;
  if (key === '1') {
    if (beast.trait === 'wraith') say(s, 'Your axe whistles through the wraith. Salt, or nothing.');
    else { beast.hp -= 3; say(s, `You strike the ${beast.name} for 3 (hp ${Math.max(0, beast.hp)}/${beast.maxHp}).`); }
    if (beast.hp <= 0) kill(s, beast);
  } else if (key === '2') {
    s.rations--; beast.baitTurns = 3; beast.state = 'chasing bait';
    say(s, `The ${beast.name} lunges after the bait. The path is yours for 3 turns.`);
    s.spared++;
  } else if (key === '3') {
    s.salt--;
    here(s).grid[s.y][s.x] = ':';
    if (beast.trait === 'wraith') { beast.hp = 0; s.kills++; say(s, 'Salt hisses. The rock-wraith comes apart like smoke.'); }
    else { beast.state = 'held by salt'; say(s, 'You pour a white line. The beast will not cross salt.'); }
    s.spared++;
  } else if (key === '4') {
    for (const b of here(s).beasts) { b.fleeTurns = 2; b.state = 'fleeing the bell'; }
    say(s, 'The bell speaks once. Everything with teeth runs — and everything wakes.');
    s.spared++;
    if (beast.alpha) settleQuest(s, 'bell');
  } else if (key === '5') {
    s.warmth -= 3;
    const up = Math.max(2, s.y - 3);
    if (walkable(s, s.x, up)) s.y = up;
    say(s, 'You climb out of reach, lungs burning, warmth spent.');
  }
  endTurn(s, key === '1');
  return true;
}

function kill(s, beast) {
  s.kills++;
  say(s, `The ${beast.name} falls. The pass is quieter, and poorer.`);
  if (beast.alpha) settleQuest(s, 'steel');
}

function settleQuest(s, how) {
  if (s.questDone) return;
  s.questDone = true;
  s.returning = true;
  changeThePass(s.world);
  s.banner = 'QUEST SETTLED — BUT THE PASS HAS CHANGED: meltwater floods the low regions, ' +
    'an avalanche seals the chasm approach, the wind turns against you. WALK HOME.';
  say(s, `Quest settled by ${how}. Behind you, the mountain rearranges itself.`);
}

export function walkable(s, x, y) {
  if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return false;
  const t = here(s).grid[y][x];
  if (t === '=') return s.gear.has('rope');
  if (t === 'I') return s.gear.has('lantern');
  if (t === '^') return s.gear.has('pitons');
  return !['#', 'T'].includes(t);
}

export function move(s, dx, dy) {
  if (s.over) return;
  const nx = s.x + dx, ny = s.y + dy;
  const beast = here(s).beasts.find((b) => b.hp > 0 && b.x === nx && b.y === ny);
  if (beast) { choose(s, '1'); return; }
  const t = here(s).grid[ny] && here(s).grid[ny][nx];
  if (t === '=' && !s.gear.has('rope')) { say(s, 'Black air. The chasm needs a climbing rope (Region 5).'); return; }
  if (t === 'I' && !s.gear.has('lantern')) { say(s, 'Blue ice, sealed. A storm lantern would melt it (Region 3).'); return; }
  if (t === '^' && !s.gear.has('pitons')) { say(s, 'Sheer cliff. Iron pitons would anchor you (Region 2).'); return; }
  if (!walkable(s, nx, ny)) { say(s, 'Rock. The mountain says no.'); return; }
  s.x = nx; s.y = ny;
  if (t === '=') say(s, 'Rope taut, you cross the Chasm Teeth hand over hand.');
  if (t === 'I') say(s, 'Lantern held high, the ice gate sighs and melts open.');
  if (t === '~') { s.warmth -= 1; say(s, 'Meltwater to the knees. Warmth drains.'); }
  if (t === '+') { s.warmth = Math.min(s.maxWarmth, s.warmth + 6); say(s, 'A cairn fire. Warmth returns (+6).'); }
  pickup(s);
  if (t === '>' && s.region < 8) travel(s, s.region + 1, 'west');
  else if (t === '<' && s.region > 0) travel(s, s.region - 1, 'east');
  else checkShrine(s);
  endTurn(s, false);
}

function travel(s, region, from) {
  s.region = region;
  const door = from === 'west' ? here(s).westDoor : here(s).eastDoor;
  s.x = Math.min(W - 3, Math.max(2, door.x + (from === 'west' ? 1 : -1)));
  s.y = door.y;
  s.banner = `REGION ${here(s).number}/9 — ${here(s).name.toUpperCase()}: ${here(s).mood}.` +
    (here(s).changed ? ' CHANGED ON YOUR RETURN: floodwater and new teeth.' : '');
  say(s, `You enter Region ${here(s).number}, ${here(s).name}.`);
  if (s.region === 0 && s.questDone) finish(s, true);
}

function pickup(s) {
  const item = here(s).items.find((i) => i.x === s.x && i.y === s.y);
  if (!item) return;
  here(s).items = here(s).items.filter((i) => i !== item);
  if (item.kind === 'ration') { s.rations++; say(s, 'A cached ration (+1). Bait, or dinner. Your call.'); }
  else {
    s.gear.add(item.gear);
    if (item.gear === 'salt') s.salt += 4;
    s.banner = `GEAR FOUND: ${GEAR[item.gear].name.toUpperCase()} — ${GEAR[item.gear].verb}. It ${GEAR[item.gear].gate}.`;
    say(s, `You take the ${GEAR[item.gear].name}. New answers open.`);
  }
}

function checkShrine(s) {
  const r = here(s);
  if (!r.shrine || s.x !== r.shrine.x || s.y !== r.shrine.y || s.questDone) return;
  const kind = s.world.questKind;
  if (kind === 'relic') { r.grid[s.y][s.x] = '.'; settleQuest(s, 'the relic in your pack'); }
  else if (kind === 'curse') {
    if (s.gear.has('bell')) { r.grid[s.y][s.x] = '.'; settleQuest(s, 'one true bell-note'); }
    else say(s, 'The curse-heart pulses. Only the iron bell (Region 7) cracks it.');
  } else {
    const alpha = r.beasts.find((b) => b.alpha && b.hp > 0);
    if (!alpha) settleQuest(s, 'an empty den');
    else say(s, 'The alpha watches from its den. Bait, bell or steel — choose.');
  }
}

function endTurn(s, fought) {
  if (s.over) return;
  s.turn++;
  if (s.returning && s.turn % 4 === 0) s.warmth -= 1; // the wind has turned
  for (const b of here(s).beasts) {
    if (b.hp <= 0) continue;
    if (b.fleeTurns > 0) { b.fleeTurns--; stepAway(s, b); continue; }
    if (b.baitTurns > 0) { b.baitTurns--; continue; }
    if (here(s).grid[s.y][s.x] === ':' && dist(b, s) <= 2) { b.state = 'held by salt'; continue; }
    const d = dist(b, s);
    b.state = d <= 4 ? 'hunting you' : 'prowling';
    if (d === 1) {
      if (b.trait === 'thief' && s.rations > 0 && !fought) {
        s.rations--; b.fleeTurns = 3; say(s, 'The vulture tears a ration from your pack and is gone.');
      } else {
        s.hp -= b.bite;
        say(s, `The ${b.name} bites for ${b.bite}. (hp ${Math.max(0, s.hp)}/${s.maxHp})`);
      }
    } else if (d <= 6 && !(b.trait === 'heavy' && s.turn % 2 === 0)) {
      stepToward(s, b);
      if (b.trait === 'leap' && dist(b, s) === 2) stepToward(s, b);
    }
  }
  if (s.hp <= 0) finish(s, false, 'the beasts of the pass');
  else if (s.warmth <= 0) finish(s, false, 'the cold, quietly');
}

function stepToward(s, b) {
  const dx = Math.sign(s.x - b.x), dy = Math.sign(s.y - b.y);
  for (const [mx, my] of [[dx, 0], [0, dy]]) {
    const nx = b.x + mx, ny = b.y + my;
    if (nx === s.x && ny === s.y) continue;
    const t = here(s).grid[ny] && here(s).grid[ny][nx];
    if (t && !['#', 'T', '=', 'I', ':'].includes(t)) { b.x = nx; b.y = ny; return; }
  }
}

function stepAway(s, b) {
  const nx = b.x - Math.sign(s.x - b.x), ny = b.y - Math.sign(s.y - b.y);
  const t = here(s).grid[ny] && here(s).grid[ny][nx];
  if (t && !['#', 'T', '=', 'I'].includes(t)) { b.x = nx; b.y = ny; }
}

function finish(s, won, cause = '') {
  s.over = { won, cause };
  s.banner = won
    ? 'HOME. The quest is settled and the pass lets you go — this time.'
    : `THE RUN ENDS: taken by ${cause} in Region ${here(s).number}, ${here(s).name}.`;
}
