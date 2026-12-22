# 🍑 MADAME PLUM'S JAM PANTRY

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=madame-plums-jam-pantry)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/iqbalrebel27/madame-plums-jam-pantry/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=madame-plums-jam-pantry)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/iqbalrebel27/madame-plums-jam-pantry/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=madame-plums-jam-pantry)

**Stir the jam, bake the loaf, keypad the door: 1 sunny room, 3 chained
locks, 23 hotspots, 5 inventory finds, 6 hidden paw prints — and a new
recipe, bake temperature and crust code every morning.**

Madame Plum has locked you in her jam pantry for the morning — but every
secret she owns is hidden in plain sight, and Biscuit the cat (apron and
all) moves one sunbeam closer to the door each time a lock clicks open.
No two mornings match: the recipe card picks an ordered trio from the
six jars (120 orders), a bake temperature (160° / 180° / 200°) and a
fresh four-digit crust code — all readable in the room itself.

## The chain

1. **LOCK 1 · Jam cupboard** — tap the six labelled jam jars in the order
   on Madame's recipe card. The cupboard swings open: **oven mitt +
   brass key**.
2. **LOCK 2 · Oven dial** — drag the big temperature dial (or click
   − / +) to the card's temperature and open the oven with the mitt: a
   **golden loaf**, still warm. Click it in your tray — this morning's
   four-digit code is carved in the crust.
3. **LOCK 3 · Green door** — tap the crust code into the wall keypad,
   then turn the brass key. Sunlight, garden, confetti, and a 1–3 star
   rating for time, hints and mistakes.

Side finds: a **jam spoon** under the braided rug (stir the pot for a
steamy hint), a **cat treat** behind the flour sack (Biscuit trades it
for a glowing hint), a **berry teapot** that forgives one mistake, a
**window bird** that sings hints, and **6 jammy paw prints** hidden
around the room — collect them all and Biscuit forgives a paid hint.
Biscuit and the pot give free hints; **H** pulses the next objective
but costs a star.

## Play

Open `game/index.html` in a desktop browser — static files, no network.

- **Mouse:** click jars, oven, keypad, door, Biscuit, rug, pot, flour
  sack, window, teapot and paw prints; **drag the dial** to turn it
  (a still click steps −20° / +20°); click tray items to inspect them.
- **Keyboard:** `Tab` / arrows cycle the 23 hotspots, `Enter` uses one,
  `-` / `+` turn the focused dial, digits type on the keypad, `H` hint,
  `R` restart, `Esc` closes overlays, `M` mutes the synth sound.
- Progress and your best escape (time + stars) persist in `localStorage`.

## Verify

`node verify.mjs` — honest counts from the code (23 hotspots, 5 items,
3 locks, 6 paw prints), 200 sampled mornings proving the recipe /
temperature / code really vary, a full real-input playthrough in
headless Chromium (that morning's jar order, a real dial drag, oven,
loaf, keypad, door), keyboard checks, 0 console errors,
regenerates the 4 judge screenshots at 1280×480, and runs `main.ts`
twice to prove the dossier is byte-identical.

## License

MIT — see [LICENSE](LICENSE).
