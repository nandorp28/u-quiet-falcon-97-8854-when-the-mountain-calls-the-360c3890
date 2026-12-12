// render.js — draws the whole run on one bright sheet: ASCII map left, and a
// dense side panel right (seed, region, quest, true clue, gear, beast roster,
// minimap of all nine regions, and the priced encounter choices). Everything
// the brief requires is on screen at once, readable when shrunk.

import { BEASTS, GEAR, GEAR_ORDER, TILES, CREDITS } from './data.js';
import { here, encounterChoices, nearestBeast } from './rules.js';
import { W, H } from './world.js';

const INK = '#2b2620', PAPER = '#f4ecd9', PANEL = '#fffaf0', LINE = '#b8a67e';
const RED = '#a33b2e', GREEN = '#2e6b3e', BLUE = '#27636b', GOLD = '#9a6b0e';
const MONO = '"DejaVu Sans Mono", ui-monospace, monospace';

function wrap(ctx, text, width) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    if (ctx.measureText(line + ' ' + word).width > width && line) { lines.push(line); line = word; }
    else line = line ? line + ' ' + word : word;
  }
  if (line) lines.push(line);
  return lines;
}

function box(ctx, x, y, w, h, title, accent = LINE) {
  ctx.fillStyle = PANEL; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.strokeRect(x, y, w, h);
  if (title) {
    ctx.fillStyle = accent; ctx.font = `bold 15px ${MONO}`;
    ctx.fillText(title, x + 10, y + 20);
  }
}

function bar(ctx, x, y, w, value, max, color, label) {
  ctx.fillStyle = INK; ctx.font = `bold 14px ${MONO}`;
  ctx.fillText(label, x, y + 4);
  ctx.strokeStyle = LINE; ctx.lineWidth = 1.5;
  ctx.strokeRect(x + 86, y - 9, w, 14);
  ctx.fillStyle = color;
  ctx.fillRect(x + 87, y - 8, Math.max(0, (w - 2) * Math.min(1, value / max)), 12);
  ctx.fillStyle = INK;
  ctx.fillText(`${Math.max(0, value)}/${max}`, x + 92 + w, y + 4);
}

export function render(ctx, s) {
  ctx.fillStyle = PAPER; ctx.fillRect(0, 0, 1280, 800);
  ctx.textBaseline = 'alphabetic';

  // Header: name, spec counts, live banner sentence.
  ctx.fillStyle = INK; ctx.font = `bold 30px ${MONO}`;
  ctx.fillText('SALT & SUMMIT', 16, 38);
  ctx.font = `15px ${MONO}`; ctx.fillStyle = BLUE;
  ctx.fillText('ASCII roguelike · 9 regions · 3 quests · 6 gear-verbs · 6 beast kinds', 330, 38);
  ctx.fillStyle = RED; ctx.font = `bold 15px ${MONO}`;
  const banner = wrap(ctx, s.banner, 1248).slice(0, 2);
  banner.forEach((line, i) => ctx.fillText(line, 16, 62 + i * 19));

  drawMap(ctx, s, 16, 120);
  drawPanel(ctx, s, 684, 104, 580);

  // Log + controls + credits under the map.
  ctx.fillStyle = INK; ctx.font = `15px ${MONO}`;
  s.log.slice(-3).forEach((line, i) => ctx.fillText('› ' + line.slice(0, 72), 16, 648 + i * 20));
  ctx.fillStyle = BLUE; ctx.font = `bold 14px ${MONO}`;
  ctx.fillText('Move: arrows/WASD · Encounter: 1-5 · Eat: e · New seed: N', 16, 724);
  ctx.fillStyle = '#6b5d43'; ctx.font = `12.5px ${MONO}`;
  wrap(ctx, CREDITS, 1248).forEach((line, i) => ctx.fillText(line, 16, 748 + i * 16));

  if (s.over) drawOutcome(ctx, s);
}

function drawMap(ctx, s, ox, oy) {
  const cw = 18, ch = 24, region = here(s);
  ctx.fillStyle = '#e9dfc6'; ctx.fillRect(ox - 4, oy - 4, W * cw + 8, H * ch + 8);
  ctx.strokeStyle = LINE; ctx.lineWidth = 2;
  ctx.strokeRect(ox - 4, oy - 4, W * cw + 8, H * ch + 8);
  ctx.font = `bold 19px ${MONO}`; ctx.textAlign = 'center';
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const t = region.grid[y][x];
      if (t === '~') { ctx.fillStyle = '#bcd6ee'; ctx.fillRect(ox + x * cw, oy + y * ch - 17, cw, ch); }
      if (t === ':') { ctx.fillStyle = '#ffffff'; ctx.fillRect(ox + x * cw, oy + y * ch - 17, cw, ch); }
      ctx.fillStyle = (TILES[t] && TILES[t].color) || INK;
      ctx.fillText(t, ox + x * cw + cw / 2, oy + y * ch);
    }
  }
  for (const item of region.items) {
    ctx.fillStyle = GOLD;
    ctx.fillText(item.kind === 'gear' ? GEAR[item.gear].glyph : ',', ox + item.x * cw + cw / 2, oy + item.y * ch);
  }
  for (const b of region.beasts) {
    if (b.hp <= 0) continue;
    ctx.fillStyle = b.alpha ? RED : (BEASTS[b.kind] ? BEASTS[b.kind].color : INK);
    ctx.fillText(b.glyph, ox + b.x * cw + cw / 2, oy + b.y * ch);
  }
  // The adventurer, ringed so the eye lands here first.
  ctx.strokeStyle = RED; ctx.lineWidth = 2.5;
  ctx.strokeRect(ox + s.x * cw - 1, oy + s.y * ch - 19, cw + 2, ch);
  ctx.fillStyle = RED; ctx.font = `bold 21px ${MONO}`;
  ctx.fillText('@', ox + s.x * cw + cw / 2, oy + s.y * ch);
  ctx.textAlign = 'left';
  ctx.fillStyle = INK; ctx.font = `bold 15px ${MONO}`;
  ctx.fillText(`REGION ${region.number}/9 · ${region.name.toUpperCase()}${region.changed ? ' · CHANGED' : ''}`, ox, oy - 24);
}

function drawPanel(ctx, s, x, y, w) {
  const region = here(s);
  box(ctx, x, y, w, 140, `SEED ${s.seed} · REGION ${region.number} OF 9 · TURN ${s.turn}`, BLUE);
  ctx.fillStyle = INK; ctx.font = `bold 17px ${MONO}`;
  ctx.fillText(`QUEST: ${s.world.quest.title}${s.questDone ? ' — SETTLED, WALK HOME' : ''}`, x + 10, y + 46);
  ctx.font = `14.5px ${MONO}`;
  wrap(ctx, s.world.quest.goal, w - 20).slice(0, 2)
    .forEach((line, i) => ctx.fillText(line, x + 10, y + 68 + i * 18));
  ctx.fillStyle = GOLD; ctx.font = `bold 14px ${MONO}`;
  wrap(ctx, s.world.clue, w - 20).slice(0, 3)
    .forEach((line, i) => ctx.fillText(line, x + 10, y + 104 + i * 16));

  bar(ctx, x + 10, y + 162, 110, s.hp, s.maxHp, RED, 'HEALTH');
  bar(ctx, x + 292, y + 162, 110, s.warmth, s.maxWarmth, '#d97b29', 'WARMTH');
  ctx.fillStyle = INK; ctx.font = `bold 14px ${MONO}`;
  ctx.fillText(`salt ${s.salt} · rations ${s.rations} · kills ${s.kills} · spared ${s.spared}`, x + 10, y + 186);

  // Minimap: all nine regions, where you are, where the quest waits.
  ctx.font = `bold 13px ${MONO}`; ctx.fillStyle = BLUE;
  ctx.fillText('THE PASS (1 trailhead → 9 summit):', x + 10, y + 208);
  s.world.regions.forEach((r, i) => {
    const bx = x + 10 + i * 62, by = y + 216;
    ctx.fillStyle = i === s.region ? RED : r.changed ? '#bcd6ee' : '#e9dfc6';
    ctx.fillRect(bx, by, 54, 28);
    ctx.strokeStyle = LINE; ctx.strokeRect(bx, by, 54, 28);
    ctx.fillStyle = i === s.region ? '#fff' : INK;
    ctx.font = `bold 16px ${MONO}`; ctx.textAlign = 'center';
    ctx.fillText(String(r.number) + (i === 8 && !s.questDone ? '★' : i === 0 && s.questDone ? '⌂' : ''), bx + 27, by + 20);
    ctx.textAlign = 'left';
  });

  // Gear checklist: held verbs in green, missing gear named with its region.
  box(ctx, x, y + 252, w, 128, 'GEAR — EVERY PIECE IS A VERB', GREEN);
  GEAR_ORDER.forEach((g, i) => {
    const gy = y + 289 + i * 16;
    const held = s.gear.has(g);
    ctx.fillStyle = held ? GREEN : '#9a8a68';
    ctx.font = `bold 13.5px ${MONO}`;
    const note = held ? GEAR[g].verb : `waits in Region ${s.world.gearHome[g]} — ${GEAR[g].gate}`;
    ctx.fillText(`${held ? '✓' : '·'} ${GEAR[g].glyph} ${GEAR[g].name} — ${note}`.slice(0, 74), x + 12, gy);
  });

  // Beast roster with intent, then the priced choice — the heart of the game.
  const beasts = region.beasts.filter((b) => b.hp > 0);
  const rosterY = y + 396;
  ctx.fillStyle = RED; ctx.font = `bold 14px ${MONO}`;
  ctx.fillText(beasts.length ? 'BEASTS HERE — NAME · STATE · INTENT:' : 'BEASTS HERE: none. Breathe.', x + 10, rosterY);
  ctx.font = `13.5px ${MONO}`; ctx.fillStyle = INK;
  beasts.slice(0, 3).forEach((b, i) => {
    ctx.fillText(`${b.glyph} ${b.nameTag} hp ${b.hp}/${b.maxHp} · ${b.state} · ${b.intent}`.slice(0, 78),
      x + 10, rosterY + 19 + i * 17);
  });

  const choices = encounterChoices(s);
  const cy = rosterY + 72;
  if (choices.length) {
    const foe = nearestBeast(s);
    box(ctx, x, cy, w, 150, `⚔ ORDINARY ENCOUNTER: ${foe.nameTag.toUpperCase()} — CHOOSE (keys 1-5)`, RED);
    choices.forEach((c, i) => {
      const ly = cy + 44 + i * 21;
      ctx.fillStyle = c.enabled ? INK : '#a29372';
      ctx.font = `bold 14.5px ${MONO}`;
      ctx.fillText(`${c.key} ${c.name}`, x + 12, ly);
      ctx.font = `13px ${MONO}`;
      ctx.fillText(c.detail.slice(0, 43), x + 252, ly);
    });
  } else {
    box(ctx, x, cy, w, 150, 'LEGEND — THE MAP AT A GLANCE', BLUE);
    ctx.fillStyle = INK; ctx.font = `14px ${MONO}`;
    ['@ you  w wolf  c cliff-cat  r wraith  b bear  v vulture  s serpent',
     '# rock  T pine  ^ cliff(pitons)  = chasm(rope)  I ice(lantern)',
     '~ meltwater  : salt line  + cairn fire  > onward  < back',
     'Walk into a beast to strike, or step close and price five',
     'answers: strike, bait, salt, bell, retreat. Gear decides.']
      .forEach((line, i) => ctx.fillText(line.slice(0, 68), x + 12, cy + 46 + i * 21));
  }
}

function drawOutcome(ctx, s) {
  const won = s.over.won;
  box(ctx, 240, 210, 800, 360, won ? '★ RUN COMPLETE — YOU CAME HOME' : '✝ RUN OVER — DEATH ENDS THE RUN',
    won ? GREEN : RED);
  ctx.fillStyle = INK; ctx.font = `bold 22px ${MONO}`;
  wrap(ctx, s.banner, 760).forEach((line, i) => ctx.fillText(line, 270, 280 + i * 30));
  ctx.font = `17px ${MONO}`;
  const stats = [
    `Seed ${s.seed} · Quest: ${s.world.quest.title} · ${s.questDone ? 'settled' : 'unsettled'}`,
    `Turns ${s.turn} · Region reached ${here(s).number}/9 · Health ${Math.max(0, s.hp)}/${s.maxHp} · Warmth ${Math.max(0, s.warmth)}/${s.maxWarmth}`,
    `Beasts killed ${s.kills} · beasts spared by gear ${s.spared} · encounter choices made ${s.choicesMade}`,
    `Gear carried: ${[...s.gear].map((g) => GEAR[g].name).join(', ') || 'none'}`,
    won ? 'The relic, the silence, or the empty den: the village will hear of it.'
        : 'Death ends the run. The pass keeps your footprints until the next snow.',
    'Press N for a new seed — nine new regions, one new quest, one true clue.',
  ];
  stats.forEach((line, i) => ctx.fillText(line.slice(0, 72), 270, 345 + i * 30));
  ctx.fillStyle = '#6b5d43'; ctx.font = `13px ${MONO}`;
  wrap(ctx, CREDITS, 760).forEach((line, i) => ctx.fillText(line, 270, 545 + i * 17));
}
