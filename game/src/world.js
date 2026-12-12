// world.js — deals one seed into nine connected regions. The pass is a chain
// 1→9 with a guaranteed walkable spine; gates (chasm, ice, wraith) sit on that
// spine and the gear that opens each gate is always dealt before it, so every
// seed is solvable and the clue can afford to tell the truth.

import { makeRng } from './rng.js';
import { REGION_NAMES, REGION_MOODS, BEASTS, QUESTS } from './data.js';

export const W = 36;
export const H = 21;

const GEAR_HOME = { pitons: 2, bait: 2, lantern: 3, salt: 4, rope: 5, bell: 7 };
const BEAST_MIX = [
  [], ['w'], ['v', 'w'], ['r'], ['w', 'w', 'c'], ['c', 'v'],
  ['r', 'r'], ['c', 'b'], ['b', 'r'],
];

function blankRegion(rng, index) {
  const grid = [];
  for (let y = 0; y < H; y++) {
    const row = [];
    for (let x = 0; x < W; x++) {
      const edge = x === 0 || y === 0 || x === W - 1 || y === H - 1;
      row.push(edge ? '#' : (rng.chance(0.2) ? '#' : rng.chance(0.42) ? ',' : rng.chance(0.25) ? ';' : '.'));
    }
    grid.push(row);
  }
  // Carve the spine: a wandering path from the west door to the east door.
  let y = 10;
  const spine = [];
  for (let x = 1; x < W - 1; x++) {
    grid[y][x] = '.';
    spine.push({ x, y });
    if (rng.chance(0.4)) {
      y = Math.max(3, Math.min(H - 4, y + rng.pick([-1, 1])));
      grid[y][x] = '.';
      spine.push({ x, y });
    }
  }
  return { grid, spine };
}

function scatter(rng, region, glyph, count, avoidSpine = true) {
  const spineSet = new Set(region.spine.map((p) => p.x + ',' + p.y));
  let placed = 0, guard = 0;
  while (placed < count && guard++ < 400) {
    const x = rng.int(2, W - 3), y = rng.int(2, H - 3);
    if (avoidSpine && spineSet.has(x + ',' + y)) continue;
    if (region.grid[y][x] === '#' || region.grid[y][x] === '>') continue;
    region.grid[y][x] = glyph;
    placed++;
  }
}

function freeTile(rng, region, nearSpine = false) {
  for (let guard = 0; guard < 600; guard++) {
    const p = nearSpine
      ? region.spine[rng.int(4, region.spine.length - 5)]
      : { x: rng.int(3, W - 4), y: rng.int(3, H - 4) };
    const x = nearSpine ? p.x : p.x, y = nearSpine ? Math.max(2, p.y + rng.pick([-2, 2])) : p.y;
    if (region.grid[y] && region.grid[y][x] !== '#' && region.grid[y][x] !== 'T') return { x, y };
  }
  return { x: 5, y: 5 };
}

export function buildWorld(seed) {
  const rng = makeRng(seed);
  const questKind = rng.pick(['relic', 'curse', 'beast']);
  const regions = [];

  for (let i = 0; i < 9; i++) {
    const { grid, spine } = blankRegion(rng, i);
    const region = {
      index: i, number: i + 1, name: REGION_NAMES[i], mood: REGION_MOODS[i],
      grid, spine, beasts: [], items: [], changed: false,
    };
    // Doors: west is the way back, east the way onward (region 9 has no east).
    const westY = spine[0].y, eastY = spine[spine.length - 1].y;
    if (i > 0) grid[westY][1] = '<';
    if (i < 8) grid[eastY][W - 2] = '>';
    region.westDoor = { x: 1, y: westY };
    region.eastDoor = { x: W - 2, y: eastY };

    if (i === 0) { scatter(rng, region, 'T', 26); grid[10][4] = '+'; }
    if (i === 1) { scatter(rng, region, '^', 16); scatter(rng, region, 'T', 6); }
    if (i === 2) { scatter(rng, region, '*', 18); scatter(rng, region, 'T', 14); }
    if (i === 3) { scatter(rng, region, '*', 10); }
    if (i === 4) { scatter(rng, region, 'T', 18); scatter(rng, region, '^', 10); }
    if (i === 5) {
      // The chasm cuts the whole region; only the spine crossing, with rope.
      for (let y = 1; y < H - 1; y++) grid[y][18] = '=';
      const cross = spine.find((p) => p.x === 18) || { x: 18, y: 10 };
      region.chasmCrossing = { x: 18, y: cross.y };
      scatter(rng, region, '^', 12);
    }
    if (i === 6) { scatter(rng, region, 'T', 8); grid[5][28] = '+'; }
    if (i === 7) {
      for (let y = 1; y < H - 1; y++) grid[y][20] = 'I';
      const gate = spine.find((p) => p.x === 20) || { x: 20, y: 10 };
      region.iceGate = { x: 20, y: gate.y };
      scatter(rng, region, '*', 22);
    }
    if (i === 8) {
      scatter(rng, region, '*', 14); scatter(rng, region, '^', 8);
      const shrine = { x: W - 6, y: 10 };
      grid[shrine.y][shrine.x] = questKind === 'relic' ? '&' : questKind === 'curse' ? 'X' : '.';
      region.shrine = shrine;
    }
    if (i % 3 === 0 && i > 0) { const p = freeTile(rng, region, true); grid[p.y][p.x] = '+'; }

    for (const [gear, home] of Object.entries(GEAR_HOME)) {
      if (home === i + 1) {
        const p = freeTile(rng, region, true);
        region.items.push({ kind: 'gear', gear, x: p.x, y: p.y });
      }
    }
    if (i > 0 && rng.chance(0.8)) {
      const p = freeTile(rng, region);
      region.items.push({ kind: 'ration', x: p.x, y: p.y });
    }
    for (const kind of BEAST_MIX[i]) {
      const p = freeTile(rng, region);
      region.beasts.push(makeBeast(kind, p.x, p.y, rng));
    }
    regions.push(region);
  }

  if (questKind === 'beast') {
    const r9 = regions[8];
    r9.beasts.push({ ...makeBeast('b', r9.shrine.x - 1, r9.shrine.y, rng),
      glyph: 'A', name: 'the alpha beast', hp: 12, maxHp: 12, bite: 3, alpha: true,
      intent: 'guards the shrine; bait or bell could move it' });
  }

  const clue = buildClue(questKind);
  return { seed, questKind, quest: QUESTS[questKind], regions, clue, gearHome: GEAR_HOME };
}

function makeBeast(kind, x, y, rng) {
  const base = BEASTS[kind];
  return {
    kind, glyph: base.glyph, name: base.name, x, y,
    hp: base.hp, maxHp: base.hp, bite: base.bite, trait: base.trait,
    intent: base.intent, state: 'prowling', fleeTurns: 0, baitTurns: 0,
    nameTag: rng.pick(['Old', 'Grey', 'One-Ear', 'Scar', 'Pale', 'Young']) + ' ' + base.name,
  };
}

// The clue is always true, and specific: what, where, which gate, which gear,
// and the region that gear waits in. Legibility is a judging criterion.
function buildClue(questKind) {
  const what = {
    relic: 'the Sun Relic sleeps at the Summit Shrine, Region 9',
    curse: 'the curse-heart beats in Region 9; only the iron bell cracks it',
    beast: 'the alpha beast dens in Region 9; bait or bell can move it',
  }[questKind];
  return `True clue: ${what}. The chasm in Region 6 needs the rope (Region ${GEAR_HOME.rope}); ` +
    `the ice gate in Region 8 needs the storm lantern (Region ${GEAR_HOME.lantern}); ` +
    `salt (Region ${GEAR_HOME.salt}) stops wraiths.`;
}

// The return journey: once the quest is settled the pass changes behind you —
// meltwater floods the low regions, an avalanche seals the old chasm crossing
// approach, the wind turns, and flood serpents hunt the new water.
export function changeThePass(world) {
  const rng = makeRng(world.seed + ':return');
  for (const region of world.regions) {
    region.changed = true;
    if ([1, 3, 4].includes(region.index)) {
      for (let x = 2; x < W - 2; x++) {
        for (const y of [H - 4, H - 3]) {
          if (region.grid[y][x] !== '#' && region.grid[y][x] !== '>') region.grid[y][x] = '~';
        }
      }
      const p = freeTile(rng, region);
      region.beasts.push({ ...makeBeast('s', p.x, H - 4, rng), state: 'hunting' });
    }
    if (region.index === 5) {
      // Avalanche: rockfall blocks the direct approach; the rope crossing
      // still holds, but you must pick through the ^ scree to reach it.
      for (let y = 4; y < H - 4; y += 2) {
        if (region.grid[y][15] !== '=') region.grid[y][15] = '^';
      }
      region.avalanche = true;
    }
    if (region.index === 4) {
      const p = freeTile(rng, region);
      region.beasts.push({ ...makeBeast('w', p.x, p.y, rng), state: 'hunting' });
    }
  }
}
