// Sprout Hollow — bootstrap: read ?shot= / ?seed= from the URL, build the
// state, attach input, and run the animation loop. In shot mode the scene is
// rendered exactly once (frozen) so screenshots are reproducible.

import { CANVAS_W, CANVAS_H } from './config.js';
import { makeRng } from './random.js';
import { createState } from './state.js';
import { drawGame } from './render.js';
import { attachInput } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed'));
const seed = Number.isFinite(seedParam) && seedParam > 0 ? Math.floor(seedParam) : (Date.now() % 2147483647);

const rng = makeRng(seed);
const state = createState(rng);
attachInput(canvas, state);

// Read-only probe for automated play-testing (never used by the game itself).
window.__sproutDebug = () => ({
  day: state.day,
  coins: state.coins,
  screen: state.screen,
  tool: state.tool,
  seeds: { ...state.seeds },
  harvested: { ...state.harvested },
  harvestedTotal: state.harvestedTotal,
  totalEarned: state.totalEarned,
  plots: state.plots.map((p) => ({ crop: p.crop, growth: Math.round(p.growth * 100) / 100, moisture: p.moisture, weed: p.weed })),
});

if (shotName) {
  // Deterministic screenshot mode: fixed scene, one frozen frame, no sound.
  applyShot(state, shotName);
  state.muted = true;
  drawGame(ctx, state, 0);
  document.title = `Sprout Hollow — shot ${shotName}`;
} else {
  // Live play: title screen, then the animation loop.
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(100, now - last);
    last = now;
    void dt;
    drawGame(ctx, state, now);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
