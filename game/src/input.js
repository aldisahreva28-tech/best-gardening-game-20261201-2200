// Sprout Hollow — mouse and keyboard input: tool buttons, the seed shop,
// the garden beds, the top-bar buttons, and the overlay buttons.

import {
  CANVAS_W, CANVAS_H, plotAtPoint, END_DAY_RECT, SOUND_RECT, HELP_RECT,
  toolRect, shopRowRect, CROP_ORDER,
} from './config.js';
import {
  buySeed, endDay, continueAfterSeason, resetState, useToolOn,
} from './state.js';
import {
  soundPlant, soundWater, soundHarvest, soundCoin, soundError, soundDay,
} from './audio.js';
import { TITLE_BUTTON, SEASON_BUTTON, YEAR_BUTTON, HELP_BUTTON } from './render.js';

function inRect(px, py, r) {
  return px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h;
}

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_W,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_H,
  };
}

export function attachInput(canvas, state) {
  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.mouse.inside = true;
    const hit = plotAtPoint(p.x, p.y);
    state.hoverPlot = hit ? hit.index : -1;
  });

  canvas.addEventListener('mouseleave', () => {
    state.mouse.inside = false;
    state.hoverPlot = -1;
  });

  canvas.addEventListener('click', (event) => {
    const p = canvasPoint(canvas, event);

    // Title screen: any click starts the game.
    if (state.screen === 'title') {
      state.screen = 'play';
      soundDay(state);
      return;
    }
    if (state.screen === 'season') {
      if (inRect(p.x, p.y, SEASON_BUTTON)) {
        continueAfterSeason(state);
        soundDay(state);
      }
      return;
    }
    if (state.screen === 'year') {
      if (inRect(p.x, p.y, YEAR_BUTTON)) {
        resetState(state);
        soundDay(state);
      }
      return;
    }
    if (state.screen === 'help') {
      if (inRect(p.x, p.y, HELP_BUTTON)) state.screen = state.previousScreen;
      return;
    }

    // Top bar buttons.
    if (inRect(p.x, p.y, END_DAY_RECT)) {
      const result = endDay(state);
      soundDay(state);
      if (result === 'year') soundCoin(state);
      return;
    }
    if (inRect(p.x, p.y, SOUND_RECT)) {
      state.muted = !state.muted;
      return;
    }
    if (inRect(p.x, p.y, HELP_RECT)) {
      state.previousScreen = 'play';
      state.screen = 'help';
      return;
    }

    // Tool buttons.
    for (let i = 0; i < 3; i++) {
      if (inRect(p.x, p.y, toolRect(i))) {
        state.tool = ['plant', 'water', 'harvest'][i];
        return;
      }
    }

    // Seed shop rows: buy one seed and select that crop.
    for (let i = 0; i < CROP_ORDER.length; i++) {
      if (inRect(p.x, p.y, shopRowRect(i))) {
        if (buySeed(state, CROP_ORDER[i])) soundCoin(state);
        else soundError(state);
        return;
      }
    }

    // Garden beds: use the selected tool.
    const hit = plotAtPoint(p.x, p.y);
    if (hit) {
      const ok = useToolOn(state, hit.index);
      if (ok) {
        if (state.tool === 'plant') soundPlant(state);
        else if (state.tool === 'water') soundWater(state);
        else soundHarvest(state);
        // A harvest also pays coins.
        if (state.tool === 'harvest') soundCoin(state);
      } else {
        soundError(state);
      }
    }
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (state.screen === 'title') {
      state.screen = 'play';
      return;
    }
    if (state.screen === 'season' && (key === ' ' || key === 'enter')) {
      continueAfterSeason(state);
      return;
    }
    if (state.screen === 'year' && (key === 'r' || key === 'enter')) {
      resetState(state);
      return;
    }
    if (state.screen === 'help' && (key === 'escape' || key === 'h')) {
      state.screen = state.previousScreen;
      return;
    }
    if (state.screen !== 'play') return;

    if (key >= '1' && key <= '5') {
      const id = CROP_ORDER[Number(key) - 1];
      state.selectedSeed = id;
      state.tool = 'plant';
    } else if (key === 'w') {
      state.tool = 'water';
    } else if (key === 'h') {
      state.tool = 'harvest';
    } else if (key === 'p') {
      state.tool = 'plant';
    } else if (key === 'm') {
      state.muted = !state.muted;
    } else if (key === ' ') {
      event.preventDefault();
      endDay(state);
      soundDay(state);
    }
  });
}
