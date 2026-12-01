// Sprout Hollow — configuration: canvas size, layout geometry, crops, seasons.
// Every number that shapes the garden lives here so the other modules stay small
// and the layout is identical for rendering and for mouse hit-testing.

export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const COLS = 6;
export const ROWS = 4;
export const PLOT_COUNT = COLS * ROWS;

// --- Layout (canvas pixels, logical 1280x720) ---
export const TOPBAR = { x: 0, y: 0, w: 1280, h: 60 };
export const PANEL = { x: 8, y: 68, w: 244, h: 644 };
export const GARDEN = { x: 264, y: 68, w: 1008, h: 644 };

// Garden plots: 6 x 4 beds, centred inside the garden panel.
export const PLOT_W = 152;
export const PLOT_H = 140;
export const PLOT_GAP_X = 12;
export const PLOT_GAP_Y = 12;
export const PLOT_ORIGIN_X = GARDEN.x + Math.floor((GARDEN.w - (COLS * PLOT_W + (COLS - 1) * PLOT_GAP_X)) / 2);
export const PLOT_ORIGIN_Y = GARDEN.y + Math.floor((GARDEN.h - (ROWS * PLOT_H + (ROWS - 1) * PLOT_GAP_Y)) / 2);

export function plotRect(col, row) {
  return {
    x: PLOT_ORIGIN_X + col * (PLOT_W + PLOT_GAP_X),
    y: PLOT_ORIGIN_Y + row * (PLOT_H + PLOT_GAP_Y),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAtPoint(px, py) {
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const r = plotRect(col, row);
      if (px >= r.x && px < r.x + r.w && py >= r.y && py < r.y + r.h) {
        return { index: row * COLS + col, col, row, rect: r };
      }
    }
  }
  return null;
}

// --- Top bar buttons ---
export const END_DAY_RECT = { x: 1064, y: 12, w: 120, h: 36 };
export const SOUND_RECT = { x: 1192, y: 12, w: 76, h: 36 };
export const HELP_RECT = { x: 1000, y: 12, w: 56, h: 36 };

// --- Left panel sections ---
export const CALENDAR_BOX = { x: 16, y: 76, w: 228, h: 150 };
export const TOOLS_BOX = { x: 16, y: 234, w: 228, h: 84 };
export const SHOP_BOX = { x: 16, y: 326, w: 228, h: 204 };
export const INVENTORY_BOX = { x: 16, y: 538, w: 228, h: 174 };

// Tool buttons inside TOOLS_BOX (three across).
export function toolRect(i) {
  return { x: TOOLS_BOX.x + 8 + i * 74, y: TOOLS_BOX.y + 30, w: 66, h: 44 };
}

// Seed shop rows inside SHOP_BOX: header at +8, rows start at +32, each 32 tall.
export function shopRowRect(i) {
  return { x: SHOP_BOX.x + 6, y: SHOP_BOX.y + 32 + i * 32, w: SHOP_BOX.w - 12, h: 30 };
}

// --- Seasons: 7 days each, 28 days make one year. ---
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const DAYS_PER_YEAR = DAYS_PER_SEASON * SEASON_COUNT;

export const SEASONS = [
  { name: 'Spring', color: '#7ec850', dark: '#4a8f2e', sky: '#bfe8a8', blurb: 'Mild rain, quick sprouts' },
  { name: 'Summer', color: '#f2b234', dark: '#b97e14', sky: '#ffe9a8', blurb: 'Hot sun, thirsty soil' },
  { name: 'Autumn', color: '#d97b2f', dark: '#9a4f16', sky: '#f6c98f', blurb: 'Cool air, fat pumpkins' },
  { name: 'Winter', color: '#7fb2d9', dark: '#3f6d96', sky: '#cfe4f2', blurb: 'Frost slows everything' },
];

// --- Crops: days is the out-of-season time to mature; in season they grow twice as fast
// and sell for 50% more, so the calendar matters when you choose what to plant. ---
export const CROP_ORDER = ['radish', 'carrot', 'tomato', 'sunflower', 'pumpkin'];

export const CROPS = {
  radish: {
    id: 'radish', name: 'Radish', days: 2, seedCost: 3, sellPrice: 8,
    seasons: [0], leaf: '#3f9e4d', fruit: '#d94f5c',
    blurb: 'Fast cash, spring favourite',
  },
  carrot: {
    id: 'carrot', name: 'Carrot', days: 3, seedCost: 5, sellPrice: 14,
    seasons: [0, 2], leaf: '#4caf50', fruit: '#e8862e',
    blurb: 'Steady earner, cool weather',
  },
  tomato: {
    id: 'tomato', name: 'Tomato', days: 4, seedCost: 8, sellPrice: 24,
    seasons: [1], leaf: '#2f7d3a', fruit: '#e23b2e',
    blurb: 'Summer star, worth the wait',
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', days: 5, seedCost: 10, sellPrice: 30,
    seasons: [1], leaf: '#4a9e3f', fruit: '#f5c518',
    blurb: 'Tall, sunny, slow to bloom',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', days: 6, seedCost: 12, sellPrice: 40,
    seasons: [2], leaf: '#3d8b37', fruit: '#e07b1f',
    blurb: 'Autumn jackpot, plan ahead',
  },
};

// --- Economy / rules ---
export const START_COINS = 40;
export const START_SEEDS = { radish: 2, carrot: 1, tomato: 0, sunflower: 0, pumpkin: 0 };
export const MOISTURE_MAX = 100;
export const MOISTURE_DRY_LINE = 50; // at or above this, a crop grows at full speed
export const MOISTURE_LOSS_PER_DAY = 40; // soil moisture carries between days, then dries
export const RAIN_MOISTURE = 45; // a rainy day soaks every bed
export const WEED_CHANCE_PER_DAY = 0.12; // per empty tilled bed

export const WEATHERS = ['sunny', 'cloudy', 'rainy'];
export const WEATHER_LABEL = { sunny: 'Sunny', cloudy: 'Cloudy', rainy: 'Rainy' };
