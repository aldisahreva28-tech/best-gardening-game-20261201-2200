// Sprout Hollow — the game state: a fresh garden, the shop, the day cycle,
// and every action the player can take (plant, water, harvest, clear, buy, end day).

import {
  COLS, ROWS, PLOT_COUNT, DAYS_PER_SEASON, DAYS_PER_YEAR, SEASONS,
  START_COINS, START_SEEDS, WEATHERS, WEED_CHANCE_PER_DAY, RAIN_MOISTURE,
  MOISTURE_MAX, CROP_ORDER, CROPS,
} from './config.js';
import { emptyPlot, growPlotForDay, isMature, sellPrice, sowPlot, waterPlot } from './plants.js';

export function seasonIndexOf(day) {
  return Math.floor((day - 1) / DAYS_PER_SEASON) % SEASONS.length;
}

export function dayInSeason(day) {
  return ((day - 1) % DAYS_PER_SEASON) + 1;
}

export function seasonOf(day) {
  return SEASONS[seasonIndexOf(day)];
}

export function createState(rng) {
  const seeds = {};
  const harvested = {};
  for (const id of CROP_ORDER) {
    seeds[id] = START_SEEDS[id] ?? 0;
    harvested[id] = 0;
  }
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i++) plots.push(emptyPlot());
  return {
    rng,
    day: 1,
    coins: START_COINS,
    seeds,
    harvested,
    harvestedTotal: 0,
    totalEarned: 0,
    seasonEarned: 0,
    seasonHarvested: 0,
    plots,
    tool: 'plant', // 'plant' | 'water' | 'harvest'
    selectedSeed: 'radish',
    weather: 'sunny',
    screen: 'title', // 'title' | 'play' | 'season' | 'year' | 'help'
    previousScreen: 'play',
    message: '',
    messageUntil: 0,
    muted: false,
    // Cursor position (canvas coords) for the watering-can-in-hand drawing.
    mouse: { x: 640, y: 360, inside: false },
    hoverPlot: -1,
    // Season-summary numbers, filled when a season ends.
    lastSeason: null,
  };
}

/** Start a fresh year on the same state object (used by Restart). */
export function resetState(state) {
  const fresh = createState(state.rng);
  fresh.muted = state.muted;
  Object.assign(state, fresh);
  state.screen = 'play';
}

export function rollWeather(rng) {
  const roll = rng.next();
  if (roll < 0.45) return 'sunny';
  if (roll < 0.8) return 'cloudy';
  return 'rainy';
}

function say(state, text) {
  state.message = text;
  state.messageUntil = Date.now() + 2600;
}

/** Buy one seed of a crop: coins must cover the price. */
export function buySeed(state, cropId) {
  const cost = CROPS[cropId].seedCost;
  if (state.coins < cost) {
    say(state, `Not enough coins for ${CROPS[cropId].name} seeds (${cost}c)`);
    return false;
  }
  state.coins -= cost;
  state.seeds[cropId] += 1;
  state.selectedSeed = cropId;
  state.tool = 'plant';
  say(state, `Bought 1 ${CROPS[cropId].name} seed for ${cost} coins`);
  return true;
}

/** Plant the selected seed on a plot. Returns false with a message when it cannot. */
export function plantOn(state, index) {
  const plot = state.plots[index];
  if (plot.weed) {
    say(state, 'Clear the weed first (Harvest tool)');
    return false;
  }
  if (plot.crop) {
    say(state, 'Something already grows here');
    return false;
  }
  const cropId = state.selectedSeed;
  if (state.seeds[cropId] <= 0) {
    say(state, `No ${CROPS[cropId].name} seeds left — buy more in the shop`);
    return false;
  }
  state.seeds[cropId] -= 1;
  sowPlot(plot, cropId);
  say(state, `Planted ${CROPS[cropId].name}`);
  return true;
}

/** Water one bed. */
export function waterOn(state, index) {
  const plot = state.plots[index];
  if (plot.moisture >= MOISTURE_MAX) {
    say(state, 'This bed is already soaked');
    return false;
  }
  waterPlot(plot);
  say(state, 'Watered the bed');
  return true;
}

/** Harvest a mature crop (or pull a weed with the same tool). */
export function harvestOn(state, index) {
  const plot = state.plots[index];
  if (plot.weed) {
    plot.weed = false;
    say(state, 'Weed cleared');
    return true;
  }
  if (!plot.crop) {
    say(state, 'Nothing to harvest here');
    return false;
  }
  if (!isMature(plot)) {
    say(state, `${CROPS[plot.crop].name} is not ripe yet`);
    return false;
  }
  const price = sellPrice(plot.crop, seasonIndexOf(state.day));
  const cropId = plot.crop;
  state.coins += price;
  state.totalEarned += price;
  state.seasonEarned += price;
  state.harvested[cropId] += 1;
  state.harvestedTotal += 1;
  state.seasonHarvested += 1;
  state.plots[index] = emptyPlot();
  say(state, `Harvested ${CROPS[cropId].name} +${price} coins`);
  return true;
}

/** Use the currently selected tool on a plot. */
export function useToolOn(state, index) {
  if (state.tool === 'plant') return plantOn(state, index);
  if (state.tool === 'water') return waterOn(state, index);
  return harvestOn(state, index);
}

/** End the day: crops grow, soil dries, weeds may sprout, rain soaks the beds,
 *  and the calendar moves on. Returns 'season' when a season ended,
 *  'year' when the year ended, otherwise null. */
export function endDay(state) {
  const seasonIndex = seasonIndexOf(state.day);
  for (const plot of state.plots) growPlotForDay(plot, seasonIndex);

  // Weeds creep onto empty beds overnight.
  for (const plot of state.plots) {
    if (!plot.crop && !plot.weed && state.rng.chance(WEED_CHANCE_PER_DAY)) {
      plot.weed = true;
    }
  }

  state.day += 1;
  if (state.day > DAYS_PER_YEAR) {
    state.screen = 'year';
    return 'year';
  }

  // A new day brings new weather; rain soaks every bed for free.
  state.weather = rollWeather(state.rng);
  if (state.weather === 'rainy') {
    for (const plot of state.plots) {
      plot.moisture = Math.min(MOISTURE_MAX, plot.moisture + RAIN_MOISTURE);
    }
    say(state, 'Rain overnight — the beds are soaked');
  } else {
    say(state, `Day ${state.day} — ${seasonOf(state.day).name}, ${state.weather}`);
  }

  // Season boundary: show the season summary.
  if (dayInSeason(state.day) === 1) {
    state.lastSeason = {
      name: SEASONS[(seasonIndexOf(state.day) + SEASONS.length - 1) % SEASONS.length].name,
      earned: state.seasonEarned,
      harvested: state.seasonHarvested,
    };
    state.seasonEarned = 0;
    state.seasonHarvested = 0;
    state.screen = 'season';
    return 'season';
  }
  return null;
}

/** Leave the season summary and keep playing the new season. */
export function continueAfterSeason(state) {
  state.screen = 'play';
  state.lastSeason = null;
}
