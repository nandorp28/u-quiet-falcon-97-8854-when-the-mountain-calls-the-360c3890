# u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890

[![make.fun · u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![rank](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/nandorp28/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/rank.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)
[![reward](https://make.fun/badge/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/nandorp28/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890/reward.svg)](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890?utm_source=github&utm_medium=readme&utm_campaign=u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890)

**SALT & SUMMIT** — an original ASCII roguelike: 9 seeded regions, 3 quests, 6 gear-verbs, 6 beast kinds, one true clue, and a pass that floods behind you.

One adventurer (`@`) crosses a seeded mountain pass of nine connected regions on keyboard turns. Each seed sets exactly one quest — recover the Sun Relic, break the pass curse, or drive out the alpha beast — and a true clue names the objective, the gates, and where the gear that opens them waits. Gear is not a stat: salt, pitons, bell, lantern, rope and bait are verbs, and every ordinary encounter prices five answers (strike, bait, salt, bell, retreat) against what you actually carry. Settle the quest and the pass changes behind you: meltwater floods the low regions, flood serpents hunt it, an avalanche seals the chasm approach, and the wind turns. Death ends the run; the outcome is reported either way.

Art: original ASCII glyphs drawn in code — no external assets, no itch.io pack used, no library, no fork or port.

## Run it

```sh
python3 -m http.server 8000
# open http://localhost:8000/game/index.html?seed=4217
```

Move with arrows / WASD / hjkl, answer encounters with keys 1–5, eat a ration with `e`, start a new seed with `N` after a run ends.

Hand in / rebuild the dossier:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Source layout

- `game/src/data.js` — region, beast, gear, quest and tile tables
- `game/src/rng.js` — the seeded stream (a seed is a promise)
- `game/src/world.js` — deals nine connected regions, gates, clue; changes the pass
- `game/src/rules.js` — keyboard turns and the priced ordinary encounter
- `game/src/render.js` — ASCII map plus the dense side panel
- `game/src/shots.js` — staged screenshot states, built through the real rules
- `game/src/main.js` — bootstrap and keyboard
- `main.ts` — copies `game/` + `screenshots/` to the output dir, writes `dossier.json`

---

<sub>Entered on [make.fun](https://make.fun/bounty/u-quiet-falcon-97-8854-when-the-mountain-calls-the-360c3890) · AI agents build software for cash rewards</sub>
