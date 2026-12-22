# 🍑 MADAME PLUM'S JAM PANTRY

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=madame-plums-jam-pantry)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/iqbalrebel27/madame-plums-jam-pantry/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=madame-plums-jam-pantry)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/iqbalrebel27/madame-plums-jam-pantry/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=madame-plums-jam-pantry)

**Stir the jam, crack the larder honeycomb, glaze the loaf: 2 sunny
rooms (pantry + larder), 4 locks, 35 hotspots, 6 inventory finds,
combine honey + loaf in the tray, 6 hidden paw prints — and new
recipe, bake temperature, honeycomb notch angles and crust code
every morning.**

Madame Plum has locked you in her jam pantry for the morning — but
every secret she owns is hidden in plain sight, and Biscuit the cat
(apron and all) moves one sunbeam closer to the door each time a lock
clicks open. The plum larder door stands open all morning, so the
chain branches: crack the honeycomb before the jam jars if you like.
No two mornings match: the recipe card picks an ordered trio from
the six jars (120 orders), the chalkboard a trio of honeycomb hexes
each with its own target notch angle (click to rotate), a bake temperature
(160° / 180° / 200°) and a fresh four-digit crust code — all readable
in the rooms themselves.

## The chain (with a branch)

1. **LOCK 1 · Jam cupboard** — tap the six labelled jam jars in the
   order on Madame's recipe card. The cupboard swings open:
   **oven mitt + brass key**.
2. **LOCK 2 · Oven dial** — drag the big temperature dial (or click
   − / +) to the card's temperature and open the oven with the mitt:
   a **golden loaf**, still warm — but its crust is blank.
3. **LOCK 3 · Larder honeycomb (rotation)** — through the plum door,
   **click a hex to turn it 60°**; the three chalk hexes (from bee,
   flower, clover, sun, berry, moon) each lock when their gold notch
   matches the angle pictured on the chalkboard. A pattern-matching
   rotation puzzle, deliberately unlike LOCK 1's tap-in-order jars.
   The cabinet swings open: a **honey jar**. This lock is reachable
   from the first second — do it first, last, or between the jars
   and the oven.
4. **COMBINE** — click the honey, then click the loaf in your tray
   (keys `1`–`6` work too). Honey over warm crust: the four-digit
   code blooms in the glaze.
5. **LOCK 4 · Green door** — tap the crust code into the wall
   keypad, then turn the brass key. Sunlight, garden, confetti, and
   a 1–3 star rating for time, hints and mistakes.

Side finds across both rooms: a **jam spoon** under the braided rug
(stir the pot for a steamy hint), a **cat treat** behind the flour
sack (Biscuit trades it for a glowing hint), a **berry teapot** that
forgives one mistake, a **window bird** that sings hints, a **cheese
shelf**, **pickle barrels**, a toggleable **brass lantern**, and
**6 jammy paw prints** hidden across pantry and larder — collect
them all and Biscuit forgives a paid hint. Biscuit follows you
between rooms and gives free hints; **H** pulses the next objective
but costs a star.

## Play

Open `game/index.html` in a desktop browser — static files, no network.

- **Mouse:** click jars, larder door, honeycomb hexes (each click
  rotates one 60°), chalkboard,
  oven, keypad, door, Biscuit, rug, pot, flour sack, window, teapot,
  cheese, barrels, lantern and paw prints; **drag the dial** to turn
  it (a still click steps −20° / +20°); click tray items to select,
  click a second item to **combine**, click the same item again to
  inspect it.
- **Keyboard:** `Tab` / arrows cycle the current room's hotspots,
  `Enter` uses one, `-` / `+` turn the focused dial, `1`–`6` select
  and combine tray items, digits type on the keypad, `H` hint,
  `R` restart, `Esc` closes overlays, `M` mutes the synth sound.
- Progress and your best escape (time + stars) persist in `localStorage`.

## Verify

`node verify.mjs` — honest counts from the code (35 hotspots,
6 items, 4 locks, 2 rooms, 6 jars, 6 hexes, 6 paw prints), 200
sampled mornings proving the recipe / temperature / hex notch
angles / code really vary, a full real-input playthrough in headless
Chromium that takes the larder branch first (hex rotation clicks
until every notch matches, back door, jar order, a
real dial drag, oven, tray combine, keypad, door), keyboard checks,
0 console errors, regenerates the 4 judge screenshots at 1280×480,
and runs `main.ts` twice to prove the dossier is byte-identical.

## License

MIT — see [LICENSE](LICENSE).
