// Sprout Hollow — everything about crops: seasons, growth stages, prices,
// and how one day of sun and water moves a plot forward.

import { CROPS, MOISTURE_DRY_LINE, MOISTURE_LOSS_PER_DAY } from './config.js';

export function cropDef(id) {
  return CROPS[id];
}

/** True when this crop is in its favourite season (index 0 Spring .. 3 Winter). */
export function isInSeason(cropId, seasonIndex) {
  return CROPS[cropId].seasons.includes(seasonIndex);
}

/** Days a crop needs to mature this season: half (rounded up) when in season. */
export function daysToGrow(cropId, seasonIndex) {
  const days = CROPS[cropId].days;
  return isInSeason(cropId, seasonIndex) ? Math.max(1, Math.ceil(days / 2)) : days;
}

/** Coins a harvest is worth this season: +50% when in season. */
export function sellPrice(cropId, seasonIndex) {
  const base = CROPS[cropId].sellPrice;
  return isInSeason(cropId, seasonIndex) ? Math.round(base * 1.5) : base;
}

/** Visible growth stage from 0 (just sown) to 4 (mature, ready to harvest). */
export function growthStage(growth) {
  if (growth <= 0) return 0;
  if (growth < 0.34) return 1;
  if (growth < 0.67) return 2;
  if (growth < 1) return 3;
  return 4;
}

export function isMature(plot) {
  return plot.crop !== null && plot.growth >= 1;
}

/** Advance one plot by one day. Watered soil grows at full speed; dry soil
 *  still creeps along at a quarter pace, so a forgotten bed is slow, not dead.
 *  Moisture then falls, carrying the rest into the next day. */
export function growPlotForDay(plot, seasonIndex) {
  if (!plot.crop) return;
  const full = plot.moisture >= MOISTURE_DRY_LINE;
  const step = full ? 1 / daysToGrow(plot.crop, seasonIndex) : 0.25 / daysToGrow(plot.crop, seasonIndex);
  plot.growth = Math.min(1, plot.growth + step);
  plot.moisture = Math.max(0, plot.moisture - MOISTURE_LOSS_PER_DAY);
}

/** A fresh empty bed: tilled, dry, nothing planted. */
export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 0, weed: false };
}

/** Sow a seed: the bed must be empty and weed-free. */
export function sowPlot(plot, cropId) {
  plot.crop = cropId;
  plot.growth = 0;
  plot.weed = false;
}

/** Soak a bed to full moisture. */
export function waterPlot(plot) {
  plot.moisture = 100;
}
