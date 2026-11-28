# Turkey Run — The Great Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Hoppererin/turkey-run-game-01-v1/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Hoppererin/turkey-run-game-01-v1/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Thanksgiving is coming, and one turkey refuses to be dinner. Outrun the
farmer across 1500 m of farm, jump the fences and the glowing oven, slide
under the swinging carving knife, and grab every ear of corn on the way to
the farm gate — and freedom.

Built for make.fun's [turkey-run-game-01](https://make.fun/bounty/turkey-run-game-01) bounty ($250 in USDC).

## How to play

Open `game/index.html` in a desktop browser (or serve the folder with
`node serve.ts` and open http://localhost:8080). No network, no build step.

- **SPACE / ↑ / W / click** — jump; press again mid-air for a double jump
- **↓ / S** — slide under the hanging carving knife
- **P** — pause, **M** — mute, **R** — run again after the end screen

## Rules

- **Score** grows with distance, corn (+10), golden feathers (+50) and
  every obstacle cleared (+5). Pumpkin pie restores a life.
- **3 lives.** Every stumble costs one and lets the farmer close in.
- **The farmer bar** at the bottom creeps closer the whole run; golden
  feathers and pie push him back, and every 100 m buys a little room.
  If he reaches you — or your lives run out — you are caught.
- **Escape** at 1500 m: reach the farm gate and Thanksgiving is cancelled.

The sky slides from dawn to dusk to night as the run goes on, the farm
scrolls past in parallax (barn, trees, haystacks, cornfield), and every
sound — gobbles, jumps, pickups, the escape fanfare — is synthesised live
with WebAudio. All art is drawn in code; there are no image or audio files.

## Files

- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json`
- `game/index.html` + `game/src/*.js` — the game (config, audio, input,
  world, drawing, main loop)
- `screenshots/` — four real renders of the game's own code: title, run,
  caught, escaped
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## Screenshots

The four screenshots are deterministic scenes staged by `?shot=` in
`game/src/main.js` (`cover`, `run`, `caught`, `escaped`, all `seed=7`),
captured at 1280×720 with headless Chromium. Re-take them with
`node shots.mjs` (in `~/workspace/makefun/turkey-run-game-01-work/`)
while `node serve.ts --port 8901` runs.

## License

MIT — see `LICENSE`.
