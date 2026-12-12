// data.js — the tables the pass is built from: nine named regions, five beast
// kinds with readable intents, six pieces of gear that are verbs, three quests.
// Nothing here decides anything; world.js deals it out, rules.js plays it.

export const REGION_NAMES = [
  'Trailhead Pines', 'Goat Steps', 'Lantern Hollow', 'Salt Flats',
  'Wolf Saddle', 'The Chasm Teeth', 'Bell Chapel', 'Ice Gate Shelf',
  'Summit Shrine',
];

export const REGION_MOODS = [
  'pine shade, a cairn, the way home',
  'loose scree and goat bells',
  'a hollow that keeps its own dusk',
  'white ground that crunches like sugar',
  'a saddle the wolves own at noon',
  'teeth of rock over black air',
  'a chapel with no roof and one bell',
  'blue ice, older than the path',
  'the shrine, and the wind deciding',
];

// glyph, name, hp, bite, how it hunts (shown to the player as its intent)
export const BEASTS = {
  w: { glyph: 'w', name: 'ridge wolf', hp: 4, bite: 2, speed: 1, trait: 'pack',
       intent: 'circles to flank you', color: '#5b4a8a' },
  c: { glyph: 'c', name: 'cliff-cat', hp: 3, bite: 2, speed: 1, trait: 'leap',
       intent: 'crouches — it will leap 2', color: '#b35c1e' },
  r: { glyph: 'r', name: 'rock-wraith', hp: 5, bite: 3, speed: 1, trait: 'wraith',
       intent: 'drifts through stone; steel cannot hurt it', color: '#27636b' },
  b: { glyph: 'b', name: 'cave bear', hp: 9, bite: 4, speed: 0, trait: 'heavy',
       intent: 'slow, then all at once', color: '#6e3b1f' },
  v: { glyph: 'v', name: 'ration vulture', hp: 2, bite: 1, speed: 1, trait: 'thief',
       intent: 'wants your pack, not you', color: '#7a2e4d' },
  s: { glyph: 's', name: 'flood serpent', hp: 4, bite: 2, speed: 1, trait: 'swim',
       intent: 'only hunts in meltwater', color: '#1e6e46' },
};

// Gear is not a stat. Every piece is a verb that changes an ordinary encounter
// or opens a gate, and the choice panel prices it before you spend it.
export const GEAR = {
  salt:    { glyph: ':', name: 'salt pouch', verb: 'lay a salt line no beast crosses',
             gate: 'banishes rock-wraiths' },
  pitons:  { glyph: '!', name: 'iron pitons', verb: 'anchor: no knockback, climb cliffs',
             gate: 'climbs the cliff shortcut' },
  bell:    { glyph: 'o', name: 'iron bell', verb: 'ring: beasts flee 2 turns, all wake',
             gate: 'cracks the curse-heart' },
  lantern: { glyph: '*', name: 'storm lantern', verb: 'see through whiteout, melt ice',
             gate: 'melts the ice gate' },
  rope:    { glyph: '%', name: 'climbing rope', verb: 'cross chasms, descend safely',
             gate: 'crosses the Chasm Teeth' },
  bait:    { glyph: ',', name: 'wolf-bane bait', verb: 'throw: beasts chase it, not you',
             gate: 'draws the alpha beast out' },
};

export const GEAR_ORDER = ['salt', 'pitons', 'bell', 'lantern', 'rope', 'bait'];

export const QUESTS = {
  relic: {
    title: 'RECOVER THE SUN RELIC',
    goal: 'Take the Sun Relic (&) from the Summit Shrine and carry it home to Region 1.',
    verb: 'recover',
  },
  curse: {
    title: 'BREAK THE PASS CURSE',
    goal: 'Ring the iron bell at the curse-heart (X) in Region 9, then walk home.',
    verb: 'break',
  },
  beast: {
    title: 'DRIVE OUT THE ALPHA',
    goal: 'Drive the alpha beast (A) from Region 9 — bait, bell or steel — then walk home.',
    verb: 'drive out',
  },
};

export const TILES = {
  '#': { name: 'rock wall', walk: false, color: '#8a7a5f' },
  '.': { name: 'path', walk: true, color: '#a68d5f' },
  ',': { name: 'grass', walk: true, color: '#7d9b57' },
  ';': { name: 'scrub', walk: true, color: '#5f7d4a' },
  'T': { name: 'pine', walk: false, color: '#2e6b3e' },
  '^': { name: 'cliff face', walk: false, color: '#9c6b4a' },
  '=': { name: 'chasm', walk: false, color: '#3a3f5c' },
  'I': { name: 'ice gate', walk: false, color: '#5fa8c9' },
  '~': { name: 'meltwater', walk: true, color: '#3f7fbf' },
  '*': { name: 'snowdrift', walk: true, color: '#e8e2d2' },
  '+': { name: 'cairn fire', walk: true, color: '#d97b29' },
  '>': { name: 'way onward', walk: true, color: '#a33b2e' },
  '<': { name: 'way back', walk: true, color: '#a33b2e' },
  '&': { name: 'the Sun Relic', walk: true, color: '#c9920e' },
  'X': { name: 'curse-heart', walk: true, color: '#7a2e8a' },
  ':': { name: 'salt line', walk: true, color: '#f7f2e2' },
};

export const CREDITS =
  'Art: original ASCII glyphs drawn in code — no external assets, no itch.io pack used. ' +
  'An original roguelike; no fork, no port, no library.';
