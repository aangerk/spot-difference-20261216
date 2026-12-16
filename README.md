# Second Look Postcards

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/aangerk/spot-difference-20261216/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/aangerk/spot-difference-20261216/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

An original spot-the-difference game. Six pairs of postcards arrive in the
album, and the right card of each pair has been quietly repainted: a lantern
turns teal, the dock cat slips away, a snowman loses his nose. Click every
spot where the twin differs — on either postcard — before the light runs
out. Found differences are ringed on both cards, named in the ledger below,
and counted down in the big counter straddling the gap.

See the bounty: https://make.fun/bounty/best-spot-the-difference-game-20261216-0400

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and open
http://localhost:8080). No network request, no build step, no image or sound
files: every postcard is painted in canvas code and every chime is
synthesised with WebAudio.

- **Mouse:** move over either postcard — a ring cursor mirrors at the same
  spot on both, so your eyes can compare without darting — and click to mark
  a difference. Correct marks ring both cards with a burst of stars; wrong
  clicks flash a red ✗, cost 40 points and shave 5 seconds off.
- **Keyboard:** arrow keys move the ring (Shift for fine steps), **Enter**
  marks, **H** hint, **P** pause, **M** mute, **R** restart, **1–6** choose
  an unlocked postcard, **Esc** back to the gallery.
- **Hints:** three per postcard. A hint pulses a dashed gold ring around a
  hiding difference and whispers where to look ("look down low, on the
  right — something padded off"), for −75 points.
- **Streaks:** chained finds pay more (150, 175, 200, …) and the find chime
  climbs a pentatonic ladder with your streak. A miss breaks the chain.

## The album

| # | Postcard | Differences | Light |
|---|----------|-------------|-------|
| 1 | The Lantern Ferry | 8 | 2:30 |
| 2 | Pancake Morning | 8 | 2:50 |
| 3 | The Coral Post | 8 | 3:00 |
| 4 | Balloon Meadow Fair | 9 | 3:20 |
| 5 | Pigeon Square | 9 | 3:30 |
| 6 | Aurora Ice Rink | 10 | 4:00 |

Finish a postcard to unlock the next and earn up to three stars (clean,
hint-free, fast). Stars and unlocks persist in `localStorage`. Every
difference is semantic — a colour changed, a clock walked, a sheep wandered
off — never a stray pixel.

## Hand in

`node main.ts` copies `game/` and `screenshots/` to `/output` (or
`MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` with `buildDossier` from
`vendor/makefun-game.ts`, the kit library copied unchanged. Two runs write
identical bytes.

## Layout

- `game/index.html` — the page; loads `game/src/main.js`
- `game/src/scenes.js` — the six postcard painters and their differences
- `game/src/world.js` — pure rules (clicks, hints, streaks, stars, save)
- `game/src/render.js` — gallery, twin cards, counter, ledger, overlays
- `game/src/audio.js` — WebAudio synth chimes
- `game/src/config.js` — stage geometry, scoring, palette
- `main.ts`, `serve.ts`, `shots.json` — hand-in, local server, screenshot poses
- `screenshots/` — four real renders of the game (cover first)

Original idea, art, sounds and names; MIT licensed.
