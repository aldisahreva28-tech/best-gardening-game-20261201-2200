# Sprout Hollow

![bounty](https://make.fun/badge/best-gardening-game-20261201-2200.svg)
![rank](https://make.fun/badge/best-gardening-game-20261201-2200/aldisahreva28-tech/best-gardening-game-20261201-2200/rank.svg)
![reward](https://make.fun/badge/best-gardening-game-20261201-2200/aldisahreva28-tech/best-gardening-game-20261201-2200/reward.svg)

A complete, original 2D gardening game for the
[best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200).
Plant seeds in 24 garden beds, water them with your watering can, and harvest
when ripe — across four seasons of seven days each, with a season calendar
always on screen.

## How to play

- **Plant:** pick a seed in the Seed Shop (click a row, or keys `1`–`5`), then
  click a bed with the Plant tool (`P`).
- **Water:** switch to the Water tool (`W`) and click beds to soak them. Soil
  moisture carries between days, so watered beds keep growing.
- **Harvest:** when a crop shows **READY!**, click it with the Harvest tool
  (`H`) to sell it for coins.
- **End Day:** press `Space` or the End Day button. Watered crops grow, dry
  soil dries further, weeds may sprout overnight, and rain soaks every bed.
- **Seasons matter:** crops grow twice as fast and sell for 50% more in
  season — radishes love spring, tomatoes and sunflowers love summer, pumpkins
  love autumn. The calendar marks the in-season crops with a ★.
- **The year:** survive all 28 days (4 seasons) to see your year in review,
  then play again.

## The crops

| Crop | Days | Seed | Sells | In season |
| --- | --- | --- | --- | --- |
| Radish | 2 | 3c | 8c | Spring |
| Carrot | 3 | 5c | 14c | Spring, Autumn |
| Tomato | 4 | 8c | 24c | Summer |
| Sunflower | 5 | 10c | 30c | Summer |
| Pumpkin | 6 | 12c | 40c | Autumn |

Fast radishes are quick cash; slow pumpkins are the autumn jackpot. Choosing
what to plant now — and what the season rewards — is the game.

## How to run

No build step, no network. Serve `game/` with any static server and open it
in desktop Chrome:

```sh
node serve.ts
# then open http://localhost:8080
```

Or: `python3 -m http.server --directory game 8080`.

Deterministic screenshot scenes (seeded, frozen frames):

```sh
# ?shot=cover | planting | harvest | season, with ?seed=7
http://localhost:8080/?shot=cover&seed=7
```

## Files

- `game/index.html` — the page; loads `game/src/main.js` as a module.
- `game/src/config.js` — canvas size, layout, crops, seasons, economy.
- `game/src/random.js` — seeded RNG (mulberry32) for reproducible scenes.
- `game/src/plants.js` — crop growth stages, seasons, prices, daily growth.
- `game/src/state.js` — game state, shop, planting/watering/harvesting, day cycle.
- `game/src/render.js` — all canvas drawing: beds, plants, HUD, calendar, overlays.
- `game/src/input.js` — mouse and keyboard controls.
- `game/src/audio.js` — WebAudio oscillator sounds (no audio files).
- `game/src/shots.js` — deterministic `?shot=` scenes for the screenshots.
- `game/src/main.js` — bootstrap and animation loop.
- `main.ts` — copies `game/` and `screenshots/` to `/output` and writes
  `dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
- `serve.ts` — tiny static server for local play.
- `screenshots/` — 4 real renders of this game's own code in a browser.
- `shots.json` — the screenshot scenes and their URLs.

## Sounds

All sounds are inline WebAudio oscillator blips (`game/src/audio.js`). There
are no audio files and no network requests anywhere in the game.
