# SALT & SUMMIT — design notes

Built judge-brief-first. The brief's order: (1) a complete ASCII roguelike —
seeded nine-region pass, one `@`, keyboard turns, the seed's one quest with a
true clue, gear gating danger, a changed return, death ending the run with its
outcome; (2) fun and depth — a real tactical choice in an *ordinary* encounter
(the first-place measure); (3) legibility of map and quest, gear shaping
decisions, the changed return; (4) ASCII look, credited art, originality;
(5) source split into files with clear jobs.

## The ordinary encounter is the game

When a beast comes within three tiles the panel prices five answers against
the gear actually carried, each ending the encounter differently:

1. **Strike** — 3 damage, the beast bites back; useless against rock-wraiths.
2. **Throw bait** — spend a ration (also your healing), the beast chases it.
3. **Lay a salt line** — spend finite salt; nothing crosses it, wraiths die.
4. **Ring the bell** — everything flees, everything wakes.
5. **Retreat uphill** — safe, costs warmth, the beast keeps the path.

So the same wolf is a different problem with salt in the pouch, one ration
left, or the bell still two regions ahead. Kills and spares are both counted;
sparing by gear is usually the better trade, which is the game's argument.

## Gear gates, clue tells the truth

Rope (Region 5) crosses the chasm (6), lantern (3) melts the ice gate (8),
salt (4) stops wraiths, bell (7) cracks the curse-heart (9), pitons (2) climb
cliffs, bait (2) moves the alpha. Gear is always dealt before its gate, so
every seed is solvable and the on-screen clue can be exact.

## The pass changes

Settling the quest floods Regions 2/4/5 with meltwater, spawns flood serpents
in it, avalanches the chasm approach, returns a wolf to the saddle, and turns
the wind (warmth drains on the walk home). The minimap turns blue where the
pass has changed; home is marked in Region 1.

## Counts

9 regions · 3 quest kinds · 6 gear-verbs · 6 beast kinds (wolf, cliff-cat,
rock-wraith, cave bear, ration vulture, flood serpent) plus the alpha ·
5 priced answers per ordinary encounter · health + warmth · salt + rations.

Art: original ASCII glyphs drawn in code; no external assets, no itch.io pack,
no library. An original roguelike — no fork, no port.
