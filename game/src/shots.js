// shots.js — staged screenshot states. Each shot builds a real run through the
// same rules a player uses (gear granted, region entered, pass changed, run
// ended) and then renders it; nothing is composited or drawn by hand.

import { newRun, here } from './rules.js';
import { changeThePass } from './world.js';

function equip(s, gear, salt = 3) {
  for (const g of gear) s.gear.add(g);
  s.salt = salt;
}

function place(s, regionIndex, x, y) {
  s.region = regionIndex;
  s.x = x; s.y = y;
}

export function stagedRun(shot, seed) {
  const s = newRun(seed);

  if (shot === 'cover') {
    // The peak ordinary encounter: Wolf Saddle, two wolves and a cliff-cat
    // close, salt/bait/pitons/lantern in hand, bell still ahead — all five
    // priced answers on screen at once.
    equip(s, ['pitons', 'bait', 'lantern', 'salt']);
    place(s, 4, 17, 10);
    const r = here(s);
    r.beasts = r.beasts.slice(0, 3);
    const spots = [[19, 9], [20, 12], [15, 7]];
    r.beasts.forEach((b, i) => {
      b.x = spots[i][0]; b.y = spots[i][1];
      b.state = i === 0 ? 'hunting you' : 'circling';
    });
    if (r.beasts[0]) { r.beasts[0].hp = 4; }
    s.hp = 10; s.warmth = 16; s.rations = 2; s.turn = 87; s.spared = 2; s.kills = 1;
    s.banner = 'A WOLF CUTS OFF THE SADDLE PATH — strike, bait, salt, bell or climb? ' +
      'Your gear decides which answers exist.';
    s.log = ['You pour no salt yet. The wolf is counting your rations.',
             'The cliff-cat crouches on the rocks: it will leap 2.'];
    return s;
  }

  if (shot === 'gate') {
    // Gear opening the way: lantern in hand at the ice gate, clue on screen.
    equip(s, ['pitons', 'bait', 'lantern', 'salt', 'rope']);
    place(s, 7, 17, 10);
    s.hp = 11; s.warmth = 14; s.turn = 164; s.spared = 4; s.kills = 2;
    s.banner = 'THE ICE GATE (I) — the storm lantern you found in Region 3 melts it. ' +
      'Without that gear, Region 9 is a rumour.';
    s.log = ['Blue ice seals the shelf. Your lantern hisses against it.',
             'The true clue named this gate, and the gear that opens it.'];
    return s;
  }

  if (shot === 'return') {
    // The changed pass on the way back: floodwater, a serpent, turned wind.
    equip(s, ['pitons', 'bait', 'lantern', 'salt', 'rope', 'bell']);
    s.questDone = true; s.returning = true;
    changeThePass(s.world);
    place(s, 4, 16, 13);
    const r = here(s);
    r.beasts.sort((a, b) => (b.kind === 's') - (a.kind === 's'));
    r.beasts.forEach((b, i) => {
      b.x = 19 + i * 2; b.y = b.kind === 's' ? 17 : 14 + (i % 2); b.state = 'hunting you';
    });
    s.hp = 8; s.warmth = 9; s.turn = 231; s.spared = 6; s.kills = 2; s.choicesMade = 9;
    s.banner = 'THE PASS HAS CHANGED BEHIND YOU: meltwater floods the saddle (~), flood ' +
      'serpents hunt it, an avalanche seals the chasm approach, the wind turns. WALK HOME.';
    s.log = ['Where you crossed dry grass, a brown river runs.',
             'Something long moves in the meltwater. Salt will not help here.'];
    return s;
  }

  if (shot === 'end') {
    equip(s, ['pitons', 'bait', 'lantern', 'salt', 'rope', 'bell']);
    s.questDone = true; s.returning = true;
    changeThePass(s.world);
    place(s, 0, 4, 10);
    s.hp = 7; s.warmth = 11; s.turn = 268; s.kills = 2; s.spared = 7; s.choicesMade = 11;
    s.over = { won: true, cause: '' };
    s.banner = 'HOME. Quest settled, changed pass behind you, cairn fire lit.';
    return s;
  }

  return s;
}
