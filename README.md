# The Cartographer's Atlas — Spot the Difference 🗺️

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tika0301/cartographers-atlas/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/tika0301/cartographers-atlas/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

An original, dependency-free spot-the-difference game built for the make.fun
**"Make the best spot the difference game"** bounty. A cartographer copied
six atlas plates by hand — and in every copy, a few details quietly changed.
Open the game and Plate 1 is already on the table: no title screen, no
downloads, no network, no image assets. Every scene is drawn procedurally on
canvas, every sound is a tiny WebAudio chime.

## Play

Open `game/index.html` in any modern desktop browser, **or** serve the folder
with any static file server:

```sh
python3 -m http.server 8000
# then visit http://localhost:8000/game/
```

`main.ts` is the make.fun hand-in program (Node 22, standard library only):
it copies `game/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library.

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How to play

1. **Compare.** Each plate shows two near-identical pictures side by side:
   *Plate I · The Original* and *Plate II · The Copy*.
2. **Click either picture** where they differ. A gold ring with a green
   check marks the find on both plates, and the big counter at the top
   counts down how many differences are left.
3. **Mind the penalties.** A wrong click costs 25 points and flashes a red
   ✕; clicking an already-found ring is free.
4. **Hints.** Three per plate (`H` or the Hint button): a pulsing cyan ring
   circles one hiding difference for −50 points.
5. **Finish the plate** for a 1–3 star rating, a time bonus for beating par,
   and the next plate. Progress, best scores and stars persist in
   `localStorage`.

Keyboard: `H` hint · `R` restart · `1`–`6` choose plate · `L` atlas index ·
`M` sound · `N` next plate after a win.

## The six plates (40 differences)

| Plate | Scene | Differences |
|---|---|---|
| 1 | Harbor at Dusk — sailboats, a lighthouse, one dark window | 8 |
| 2 | Cabin in the Pines — chimney smoke, an owl, a short fence post | 6 |
| 3 | The Night Market — lanterns, oranges, and one missing cat | 7 |
| 4 | Observatory Hill — a comet, a swung telescope, a flipped signpost | 6 |
| 5 | Autumn Park — a repainted kite, a duck, a book on the bench | 7 |
| 6 | Dawn on the Pier — a gull, a repainted bucket, a drifting bobber | 6 |

Differences come in five flavors — objects **missing** from the copy,
**extra** objects that only exist in the copy, **repainted** colors,
**moved** objects, and changed **patterns** — each planted in the drawing
code itself, so the artwork and the click targets can never disagree.

## Under the hood

Plain ES modules, no build step, no dependencies:

- `game/src/scenes.js` — the six plates as procedural canvas paintings;
  one painter per scene, parameterized by original vs. copy.
- `game/src/differences.js` — plate data and pure game logic (hit testing,
  scoring, star ratings); unit-testable headlessly with node.
- `game/src/render.js` — atlas page, brass frames, HUD counter, rings,
  hint pulses, win card and plate-select index.
- `game/src/main.js` — state machine, timer, screenshot staging (`?shot=1|2|3`).
- `game/src/input.js`, `audio.js`, `storage.js`, `config.js` — pointer and
  keyboard, synthesized WebAudio cues, localStorage progress, layout constants.

Gentle animation (water glitter, fireflies, falling leaves) runs identically
on both plates, so motion never gives a difference away. The timer pauses
when the tab is hidden.

## License

MIT — see [LICENSE](LICENSE). `vendor/makefun-game.ts` is the make.fun kit
library, copied unchanged as the bounty requires.
