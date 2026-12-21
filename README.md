# 🍑 MADAME PLUM'S JAM PANTRY

[![make.fun · best-escape-room-game-20261221-1600](https://make.fun/badge/best-escape-room-game-20261221-1600.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=madame-plums-jam-pantry)
[![rank](https://make.fun/badge/best-escape-room-game-20261221-1600/iqbalrebel27/madame-plums-jam-pantry/rank.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=madame-plums-jam-pantry)
[![reward](https://make.fun/badge/best-escape-room-game-20261221-1600/iqbalrebel27/madame-plums-jam-pantry/reward.svg)](https://make.fun/bounty/best-escape-room-game-20261221-1600?utm_source=github&utm_medium=readme&utm_campaign=madame-plums-jam-pantry)

**Stir the jam, bake the loaf, keypad the door: 1 sunny room, 3 chained
locks, 15 hotspots, 5 inventory finds.**

Madame Plum has locked you in her jam pantry for the morning — but every
secret she owns is hidden in plain sight, and Biscuit the cat (apron and
all) moves one sunbeam closer to the door each time a lock clicks open.

## The chain

1. **LOCK 1 · Jam cupboard** — tap the six labelled jam jars in the order
   on Madame's recipe card (plum → apricot → berry). The cupboard swings
   open: **oven mitt + brass key**.
2. **LOCK 2 · Oven dial** — turn the big temperature dial to the card's
   **180°** and open the oven with the mitt: a **golden loaf**, still warm.
   Click it in your tray — a four-digit code is carved in the crust.
3. **LOCK 3 · Green door** — tap the crust code into the wall keypad,
   then turn the brass key. Sunlight, garden, confetti, and a 1–3 star
   rating for time, hints and mistakes.

Side finds: a **jam spoon** under the braided rug (stir the pot for a
steamy hint) and a **cat treat** behind the flour sack (Biscuit trades it
for a glowing hint). Biscuit and the pot give free hints; **H** pulses the
next objective but costs a star.

## Play

Open `game/index.html` in a desktop browser — static files, no network.

- **Mouse:** click jars, dial (left −20° / right +20°), oven, keypad,
  door, Biscuit, rug, pot, flour sack; click tray items to inspect them.
- **Keyboard:** `Tab` / arrows cycle the 15 hotspots, `Enter` uses one,
  `-` / `+` turn the focused dial, digits type on the keypad, `H` hint,
  `R` restart, `Esc` closes overlays, `M` mutes the synth sound.
- Progress and your best escape (time + stars) persist in `localStorage`.

## Verify

`node verify.mjs` — honest counts from the code (15 hotspots, 5 items,
3 locks), a full real-input playthrough in headless Chromium (jar order,
dial, oven, loaf, keypad, door), keyboard checks, 0 console errors,
regenerates the 4 judge screenshots at 1280×480, and runs `main.ts`
twice to prove the dossier is byte-identical.

## License

MIT — see [LICENSE](LICENSE).
