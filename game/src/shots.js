// Sprout Hollow — deterministic screenshot scenes for ?shot=.
// Each scene sets up one fixed garden state (no animation, no randomness at
// render time) so the same URL always renders the same picture.

import { CROP_ORDER } from './config.js';
import { seasonIndexOf } from './state.js';

/** Fill every bed from a list of [cropId, growth, moisture] triples. */
function fillBeds(state, layout) {
  for (let i = 0; i < state.plots.length; i++) {
    const cell = layout[i];
    if (!cell) {
      state.plots[i] = { crop: null, growth: 0, moisture: 0, weed: false };
      continue;
    }
    state.plots[i] = { crop: cell[0], growth: cell[1], moisture: cell[2], weed: false };
  }
}

function seedPouch(state, counts) {
  for (const id of CROP_ORDER) state.seeds[id] = counts[id] ?? 0;
}

function harvestTally(state, counts) {
  for (const id of CROP_ORDER) state.harvested[id] = counts[id] ?? 0;
  state.harvestedTotal = Object.values(state.harvested).reduce((a, b) => a + b, 0);
}

/** Cover: a full spring garden with crops at every growth stage, the watering
 *  can in hand over a bed, and the whole HUD (calendar, shop, inventory). */
export function applyCover(state) {
  state.screen = 'play';
  state.day = 3;
  state.weather = 'sunny';
  state.coins = 86;
  state.tool = 'water';
  state.selectedSeed = 'tomato';
  state.mouse = { x: 640, y: 300, inside: true };
  seedPouch(state, { radish: 3, carrot: 2, tomato: 4, sunflower: 1, pumpkin: 1 });
  harvestTally(state, { radish: 4, carrot: 2 });
  state.totalEarned = 74;
  state.seasonEarned = 74;
  state.seasonHarvested = 6;
  const R = 'radish', C = 'carrot', T = 'tomato', S = 'sunflower', P = 'pumpkin';
  fillBeds(state, [
    [R, 0.0, 90], [R, 0.45, 80], [R, 1.0, 60], [C, 0.2, 95], [C, 0.8, 70], [T, 0.15, 85],
    [T, 0.55, 75], [T, 1.0, 55], [S, 0.3, 90], [S, 0.7, 65], [P, 0.1, 80], [P, 0.5, 70],
    [R, 0.75, 60], [C, 1.0, 50], [T, 0.35, 85], [S, 1.0, 55], [P, 0.85, 60], [R, 0.25, 95],
    null, [C, 0.5, 75], [T, 0.9, 65], [S, 0.45, 80], [P, 0.25, 90], [R, 1.0, 55],
  ]);
  state.plots[18].weed = true;
  state.message = 'Watered the bed';
  state.messageUntil = Date.now() + 60000;
}

/** Planting: day one, fresh tilled beds, the trowel in hand, a seed selected. */
export function applyPlanting(state) {
  state.screen = 'play';
  state.day = 1;
  state.weather = 'cloudy';
  state.coins = 40;
  state.tool = 'plant';
  state.selectedSeed = 'radish';
  state.mouse = { x: 500, y: 240, inside: true };
  seedPouch(state, { radish: 4, carrot: 2, tomato: 1, sunflower: 0, pumpkin: 0 });
  harvestTally(state, {});
  const R = 'radish', C = 'carrot';
  fillBeds(state, [
    [R, 0.0, 40], [R, 0.0, 40], null, null, null, null,
    [C, 0.0, 30], null, null, null, null, null,
    null, null, null, null, null, null,
    null, null, null, null, null, null,
  ]);
  state.message = 'Planted Radish';
  state.messageUntil = Date.now() + 60000;
}

/** Harvest: a ripe summer garden, the hand tool ready, a full harvest tally. */
export function applyHarvest(state) {
  state.screen = 'play';
  state.day = 12;
  state.weather = 'sunny';
  state.coins = 214;
  state.tool = 'harvest';
  state.selectedSeed = 'pumpkin';
  state.mouse = { x: 790, y: 300, inside: true };
  seedPouch(state, { radish: 1, carrot: 2, tomato: 3, sunflower: 2, pumpkin: 2 });
  harvestTally(state, { radish: 8, carrot: 5, tomato: 6, sunflower: 3 });
  state.totalEarned = 312;
  state.seasonEarned = 148;
  state.seasonHarvested = 14;
  const R = 'radish', C = 'carrot', T = 'tomato', S = 'sunflower', P = 'pumpkin';
  fillBeds(state, [
    [R, 1.0, 45], [C, 1.0, 40], [T, 1.0, 50], [S, 1.0, 45], [T, 1.0, 55], [C, 1.0, 40],
    [T, 0.85, 60], [S, 1.0, 50], [P, 0.6, 70], [P, 1.0, 45], [R, 1.0, 40], [C, 0.9, 55],
    [S, 0.75, 65], [T, 1.0, 50], [R, 1.0, 45], [P, 0.35, 80], [C, 1.0, 40], [T, 0.95, 60],
    [R, 0.5, 75], [S, 1.0, 45], [P, 1.0, 50], [C, 1.0, 40], [T, 1.0, 55], [R, 1.0, 45],
  ]);
  state.message = 'Harvested Tomato +36 coins';
  state.messageUntil = Date.now() + 60000;
}

/** Season: the spring season summary over an autumn pumpkin garden. */
export function applySeason(state) {
  state.screen = 'season';
  state.day = 15;
  state.weather = 'cloudy';
  state.coins = 168;
  state.tool = 'water';
  state.selectedSeed = 'pumpkin';
  state.mouse = { x: 640, y: 300, inside: false };
  seedPouch(state, { radish: 2, carrot: 1, tomato: 2, sunflower: 1, pumpkin: 3 });
  harvestTally(state, { radish: 9, carrot: 6, tomato: 4 });
  state.totalEarned = 268;
  state.lastSeason = { name: 'Summer', earned: 148, harvested: 14 };
  const P = 'pumpkin', S = 'sunflower', T = 'tomato', C = 'carrot';
  fillBeds(state, [
    [P, 0.7, 80], [P, 0.4, 85], [S, 1.0, 50], [P, 0.9, 60], [T, 1.0, 55], [C, 1.0, 45],
    [P, 0.55, 75], [S, 0.8, 65], [P, 1.0, 50], [T, 0.9, 60], [P, 0.25, 90], [S, 1.0, 50],
    [P, 0.85, 60], [C, 0.75, 70], [P, 0.5, 80], [S, 1.0, 55], [P, 1.0, 50], [T, 0.65, 75],
    [P, 0.35, 85], [S, 0.9, 60], [P, 0.7, 75], [C, 1.0, 45], [P, 1.0, 50], [S, 1.0, 55],
  ]);
  state.message = '';
  state.messageUntil = 0;
}

export const SHOT_SCENES = {
  cover: applyCover,
  planting: applyPlanting,
  harvest: applyHarvest,
  season: applySeason,
};

/** Apply a named scene to a fresh state; unknown names fall back to cover. */
export function applyShot(state, name) {
  const scene = SHOT_SCENES[name] || SHOT_SCENES.cover;
  scene(state);
  return name in SHOT_SCENES ? name : 'cover';
}
