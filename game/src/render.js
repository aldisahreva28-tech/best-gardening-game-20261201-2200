// Sprout Hollow — all canvas drawing: the garden beds, the plants at every
// growth stage, the HUD (calendar, shop, inventory, tools), the watering can
// in hand, and the title / season / year overlays.

import {
  CANVAS_W, CANVAS_H, COLS, ROWS, TOPBAR, PANEL, GARDEN,
  PLOT_W, PLOT_H, plotRect, CALENDAR_BOX, TOOLS_BOX, SHOP_BOX, INVENTORY_BOX,
  END_DAY_RECT, SOUND_RECT, HELP_RECT, toolRect, shopRowRect,
  SEASONS, DAYS_PER_SEASON, CROP_ORDER, CROPS, WEATHER_LABEL,
} from './config.js';
import { dayInSeason, seasonIndexOf, seasonOf } from './state.js';
import { growthStage, isInSeason, sellPrice } from './plants.js';

const TOOLS = [
  { id: 'plant', key: 'P', label: 'Plant' },
  { id: 'water', key: 'W', label: 'Water' },
  { id: 'harvest', key: 'H', label: 'Harvest' },
];

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || '600'} ${size}px 'Trebuchet MS', Verdana, sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function panel(ctx, box, title) {
  ctx.fillStyle = 'rgba(255, 253, 240, 0.96)';
  roundRect(ctx, box.x, box.y, box.w, box.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#c9b489';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, title, box.x + 12, box.y + 14, 13, '#5a4632', '800');
  ctx.strokeStyle = '#e0d3b3';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(box.x + 10, box.y + 26);
  ctx.lineTo(box.x + box.w - 10, box.y + 26);
  ctx.stroke();
}

// --- Plants: drawn from simple shapes, one look per crop per stage. ---

function drawLeaves(ctx, cx, cy, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(cx - s * 0.45, cy - s * 0.25, s * 0.55, s * 0.28, -0.5, 0, Math.PI * 2);
  ctx.ellipse(cx + s * 0.45, cy - s * 0.25, s * 0.55, s * 0.28, 0.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlant(ctx, cropId, stage, cx, cy, s) {
  const def = CROPS[cropId];
  ctx.save();
  ctx.translate(cx, cy);
  if (stage === 0) {
    // Just sown: three seed dots in the soil.
    ctx.fillStyle = '#6b4a2b';
    for (const [dx, dy] of [[-14, 4], [0, -2], [14, 5]]) {
      ctx.beginPath();
      ctx.arc(dx * (s / 40), dy * (s / 40), 3.5 * (s / 40), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 1) {
    // Sprout: two small leaves.
    ctx.strokeStyle = def.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(0, -8);
    ctx.stroke();
    drawLeaves(ctx, 0, -6, s * 0.45, def.leaf);
  } else if (stage === 2) {
    // Growing: taller stem, fuller leaves.
    ctx.strokeStyle = def.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(0, -14);
    ctx.stroke();
    drawLeaves(ctx, 0, -10, s * 0.7, def.leaf);
    drawLeaves(ctx, 0, 2, s * 0.55, def.leaf);
  } else if (stage === 3) {
    // Nearly ripe: crop-specific young fruit.
    ctx.strokeStyle = def.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 12);
    ctx.lineTo(0, -18);
    ctx.stroke();
    drawLeaves(ctx, 0, -12, s * 0.85, def.leaf);
    if (cropId === 'radish') {
      ctx.fillStyle = def.fruit;
      ctx.beginPath();
      ctx.arc(0, 8, s * 0.28, 0, Math.PI * 2);
      ctx.fill();
    } else if (cropId === 'carrot') {
      ctx.fillStyle = def.fruit;
      ctx.beginPath();
      ctx.moveTo(-6, 12);
      ctx.lineTo(6, 12);
      ctx.lineTo(0, 2);
      ctx.closePath();
      ctx.fill();
    } else if (cropId === 'tomato') {
      ctx.fillStyle = '#7fb069';
      for (const [dx, dy] of [[-10, 2], [10, 4], [0, -2]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, s * 0.16, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cropId === 'sunflower') {
      ctx.fillStyle = '#f5c518';
      ctx.beginPath();
      ctx.arc(0, -22, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6b4a2b';
      ctx.beginPath();
      ctx.arc(0, -22, s * 0.13, 0, Math.PI * 2);
      ctx.fill();
    } else if (cropId === 'pumpkin') {
      ctx.fillStyle = def.fruit;
      ctx.beginPath();
      ctx.arc(0, 6, s * 0.32, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Mature: the full crop, big and unmistakable.
    if (cropId === 'radish') {
      drawLeaves(ctx, 0, -18, s * 0.8, def.leaf);
      ctx.fillStyle = def.fruit;
      ctx.beginPath();
      ctx.arc(0, 4, s * 0.42, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#f2f2f2';
      ctx.beginPath();
      ctx.arc(-6, 12, s * 0.16, 0, Math.PI * 2);
      ctx.fill();
    } else if (cropId === 'carrot') {
      drawLeaves(ctx, 0, -16, s * 0.9, def.leaf);
      ctx.fillStyle = def.fruit;
      ctx.beginPath();
      ctx.moveTo(-10, 12);
      ctx.lineTo(10, 12);
      ctx.lineTo(4, -6);
      ctx.lineTo(-4, -6);
      ctx.closePath();
      ctx.fill();
    } else if (cropId === 'tomato') {
      drawLeaves(ctx, 0, -8, s * 1.0, def.leaf);
      ctx.fillStyle = def.fruit;
      for (const [dx, dy] of [[-12, 6], [12, 8], [0, -2], [14, -6]]) {
        ctx.beginPath();
        ctx.arc(dx, dy, s * 0.24, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (cropId === 'sunflower') {
      ctx.strokeStyle = def.leaf;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.lineTo(0, -26);
      ctx.stroke();
      drawLeaves(ctx, 0, 2, s * 0.6, def.leaf);
      ctx.fillStyle = '#f5c518';
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * s * 0.42, -30 + Math.sin(a) * s * 0.42, s * 0.2, s * 0.11, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#6b4a2b';
      ctx.beginPath();
      ctx.arc(0, -30, s * 0.26, 0, Math.PI * 2);
      ctx.fill();
    } else if (cropId === 'pumpkin') {
      ctx.strokeStyle = def.leaf;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-20, 12);
      ctx.quadraticCurveTo(0, -6, 20, 12);
      ctx.stroke();
      drawLeaves(ctx, -14, -2, s * 0.55, def.leaf);
      ctx.fillStyle = def.fruit;
      ctx.beginPath();
      ctx.ellipse(0, 6, s * 0.52, s * 0.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#b85c14';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-10, -8);
      ctx.quadraticCurveTo(-14, 6, -10, 18);
      ctx.moveTo(10, -8);
      ctx.quadraticCurveTo(14, 6, 10, 18);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawWeed(ctx, cx, cy, s) {
  ctx.strokeStyle = '#5d8a3c';
  ctx.lineWidth = 3;
  for (const dx of [-12, 0, 12]) {
    ctx.beginPath();
    ctx.moveTo(cx + dx, cy + 12);
    ctx.quadraticCurveTo(cx + dx - 4, cy - 6, cx + dx + 2, cy - 18);
    ctx.stroke();
  }
  text(ctx, 'WEED', cx, cy - 30, 11, '#5d8a3c', '800', 'center');
}

// --- The watering can, drawn at the cursor when the Water tool is in hand. ---
function drawWateringCan(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.15);
  // Body
  ctx.fillStyle = '#3f8fd2';
  roundRect(ctx, -14 * s, -10 * s, 28 * s, 22 * s, 5 * s);
  ctx.fill();
  ctx.strokeStyle = '#2a6aa0';
  ctx.lineWidth = 2 * s;
  ctx.stroke();
  // Spout with droplets
  ctx.strokeStyle = '#2a6aa0';
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(12 * s, -4 * s);
  ctx.lineTo(26 * s, -14 * s);
  ctx.stroke();
  ctx.fillStyle = '#7fc4f0';
  for (const [dx, dy] of [[28, -8], [32, -2], [26, 2]]) {
    ctx.beginPath();
    ctx.arc(dx * s, dy * s, 2.5 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  // Handle
  ctx.strokeStyle = '#2a6aa0';
  ctx.lineWidth = 3 * s;
  ctx.beginPath();
  ctx.arc(-14 * s, 1 * s, 9 * s, Math.PI * 0.6, Math.PI * 1.5);
  ctx.stroke();
  ctx.restore();
}

function drawTrowel(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(0.6);
  ctx.fillStyle = '#8a5a2b';
  roundRect(ctx, -3 * s, -16 * s, 6 * s, 18 * s, 3 * s);
  ctx.fill();
  ctx.fillStyle = '#c8ccd0';
  ctx.beginPath();
  ctx.moveTo(-7 * s, 2 * s);
  ctx.lineTo(7 * s, 2 * s);
  ctx.lineTo(0, 20 * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHand(ctx, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#f2c89b';
  roundRect(ctx, -8 * s, -10 * s, 16 * s, 20 * s, 6 * s);
  ctx.fill();
  ctx.fillStyle = '#f2c89b';
  for (let i = 0; i < 4; i++) {
    roundRect(ctx, (-7 + i * 4.5) * s, -18 * s, 3.5 * s, 10 * s, 2 * s);
    ctx.fill();
  }
  ctx.restore();
}

// --- Garden beds ---
function drawPlot(ctx, plot, col, row, hover, now) {
  const r = plotRect(col, row);
  const moist = plot.moisture >= 50;
  // Soil: dark and damp when watered, pale and dry when not.
  ctx.fillStyle = moist ? '#5d3f24' : '#8a6a42';
  roundRect(ctx, r.x, r.y, r.w, r.h, 12);
  ctx.fill();
  ctx.strokeStyle = hover ? '#ffd94d' : '#6b4a2b';
  ctx.lineWidth = hover ? 4 : 2;
  ctx.stroke();
  // Furrows
  ctx.strokeStyle = moist ? '#4a2f18' : '#77573a';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    const fy = r.y + (r.h / 4) * i;
    ctx.beginPath();
    ctx.moveTo(r.x + 10, fy);
    ctx.lineTo(r.x + r.w - 10, fy);
    ctx.stroke();
  }
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + 6;
  if (plot.weed) {
    drawWeed(ctx, cx, cy, 1);
  } else if (plot.crop) {
    const stage = growthStage(plot.growth);
    drawPlant(ctx, plot.crop, stage, cx, cy, 40);
    if (stage === 4) {
      // Ready to harvest: golden glow + pulsing tag.
      const pulse = 0.6 + 0.4 * Math.sin(now / 300);
      ctx.strokeStyle = `rgba(255, 217, 77, ${pulse})`;
      ctx.lineWidth = 3;
      roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 10);
      ctx.stroke();
      ctx.fillStyle = '#ffd94d';
      roundRect(ctx, cx - 34, r.y + 8, 68, 20, 10);
      ctx.fill();
      text(ctx, 'READY!', cx, r.y + 19, 12, '#5a3d00', '800', 'center');
    } else {
      // Growth bar under the plant.
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      roundRect(ctx, cx - 34, r.y + r.h - 18, 68, 8, 4);
      ctx.fill();
      ctx.fillStyle = '#8fd14f';
      roundRect(ctx, cx - 34, r.y + r.h - 18, 68 * Math.max(0.06, plot.growth), 8, 4);
      ctx.fill();
    }
  } else {
    text(ctx, 'empty bed', cx, cy, 13, 'rgba(255,255,255,0.45)', '600', 'center');
  }
  // Moisture droplet in the corner.
  if (plot.moisture > 0) {
    const drops = plot.moisture >= 50 ? 2 : 1;
    for (let i = 0; i < drops; i++) {
      ctx.fillStyle = '#6fc3f0';
      ctx.beginPath();
      ctx.arc(r.x + r.w - 16 - i * 12, r.y + r.h - 14, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// --- Top bar ---
function drawTopBar(ctx, state) {
  ctx.fillStyle = '#2e5d23';
  ctx.fillRect(TOPBAR.x, TOPBAR.y, TOPBAR.w, TOPBAR.h);
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(34, 30, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2e5d23';
  ctx.beginPath();
  ctx.ellipse(28, 22, 6, 9, -0.4, 0, Math.PI * 2);
  ctx.ellipse(40, 22, 6, 9, 0.4, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'SPROUT HOLLOW', 56, 31, 24, '#fff8e0', '800');
  const season = seasonOf(state.day);
  text(ctx, `Day ${dayInSeason(state.day)} of ${season.name}  •  Day ${state.day}/28  •  ${WEATHER_LABEL[state.weather]}`, 640, 31, 17, '#eaf5d8', '700', 'center');
  // Coins
  ctx.fillStyle = '#ffd94d';
  ctx.beginPath();
  ctx.arc(872, 30, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '¢', 872, 31, 14, '#8a6508', '800', 'center');
  text(ctx, `${state.coins}`, 892, 31, 20, '#fff8e0', '800');
  // Buttons
  for (const [rect, label, active] of [
    [HELP_RECT, '? Help', false],
    [END_DAY_RECT, 'End Day ⏾', true],
    [SOUND_RECT, state.muted ? 'Muted' : 'Sound', false],
  ]) {
    ctx.fillStyle = active ? '#ffd94d' : 'rgba(255,255,255,0.16)';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 8);
    ctx.fill();
    text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, 14, active ? '#3a2c00' : '#fff8e0', '800', 'center');
  }
}

// --- Left panel ---
function drawCalendar(ctx, state) {
  panel(ctx, CALENDAR_BOX, 'SEASON CALENDAR');
  const seasonIdx = seasonIndexOf(state.day);
  const dayIdx = dayInSeason(state.day) - 1;
  SEASONS.forEach((season, si) => {
    const y = CALENDAR_BOX.y + 44 + si * 28;
    const isCurrent = si === seasonIdx;
    text(ctx, season.name, CALENDAR_BOX.x + 12, y, 12, isCurrent ? season.dark : '#8a7a63', '800');
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const dx = CALENDAR_BOX.x + 78 + d * 20;
      const isToday = isCurrent && d === dayIdx;
      const isPast = si < seasonIdx || (isCurrent && d < dayIdx);
      ctx.fillStyle = isToday ? '#ffd94d' : isPast ? season.color : '#e8dfc9';
      ctx.beginPath();
      ctx.arc(dx, y, isToday ? 9 : 7, 0, Math.PI * 2);
      ctx.fill();
      if (isToday) {
        ctx.strokeStyle = '#8a6508';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
    if (isCurrent) {
      // Own line at the bottom of the box, clear of the four season rows.
      text(ctx, '★ in season: ' + CROP_ORDER.filter((c) => isInSeason(c, si)).map((c) => CROPS[c].name).join(', '), CALENDAR_BOX.x + 12, CALENDAR_BOX.y + 140, 11, season.dark, '700');
    }
  });
}

function drawTools(ctx, state) {
  panel(ctx, TOOLS_BOX, 'TOOLS  (click or press key)');
  TOOLS.forEach((tool, i) => {
    const r = toolRect(i);
    const active = state.tool === tool.id;
    ctx.fillStyle = active ? '#2e5d23' : '#f0e8d2';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = active ? '#ffd94d' : '#c9b489';
    ctx.lineWidth = active ? 3 : 1;
    ctx.stroke();
    const cx = r.x + r.w / 2;
    const cy = r.y + 15;
    if (tool.id === 'plant') drawTrowel(ctx, cx, cy + 2, 0.9);
    else if (tool.id === 'water') drawWateringCan(ctx, cx, cy + 2, 0.8);
    else drawHand(ctx, cx, cy + 2, 0.9);
    text(ctx, tool.label, cx, r.y + 34, 11, active ? '#fff8e0' : '#5a4632', '800', 'center');
  });
}

function drawShop(ctx, state) {
  panel(ctx, SHOP_BOX, 'SEED SHOP  (click a row to buy)');
  const seasonIdx = seasonIndexOf(state.day);
  CROP_ORDER.forEach((id, i) => {
    const def = CROPS[id];
    const r = shopRowRect(i);
    const selected = state.selectedSeed === id;
    const inSeason = isInSeason(id, seasonIdx);
    ctx.fillStyle = selected ? '#dcefb9' : i % 2 === 0 ? '#fbf6e6' : '#f4edd6';
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#2e5d23';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    drawPlant(ctx, id, 2, r.x + 20, r.y + 18, 16);
    text(ctx, def.name + (inSeason ? ' ★' : ''), r.x + 38, r.y + 12, 13, '#3a2c1e', '800');
    text(ctx, `${def.days}d • sells ${sellPrice(id, seasonIdx)}c`, r.x + 38, r.y + 24, 10, '#8a7a63', '600');
    text(ctx, `${def.seedCost}c`, r.x + r.w - 52, r.y + 16, 13, '#8a6508', '800', 'right');
    text(ctx, `x${state.seeds[id]}`, r.x + r.w - 8, r.y + 16, 13, '#2e5d23', '800', 'right');
  });
  text(ctx, '★ = in season: grows 2x faster, sells +50%', SHOP_BOX.x + 8, SHOP_BOX.y + SHOP_BOX.h - 8, 10, '#8a7a63', '600');
}

function drawInventory(ctx, state) {
  panel(ctx, INVENTORY_BOX, 'INVENTORY');
  // One compact row per crop: seeds in the pouch on the left, harvested on the
  // right, so the whole inventory always fits inside its box.
  text(ctx, 'Crop', INVENTORY_BOX.x + 12, INVENTORY_BOX.y + 42, 11, '#8a7a63', '800');
  text(ctx, 'Seeds', INVENTORY_BOX.x + 118, INVENTORY_BOX.y + 42, 11, '#8a7a63', '800', 'center');
  text(ctx, 'Cut', INVENTORY_BOX.x + INVENTORY_BOX.w - 14, INVENTORY_BOX.y + 42, 11, '#8a7a63', '800', 'right');
  CROP_ORDER.forEach((id, i) => {
    const y = INVENTORY_BOX.y + 62 + i * 19;
    drawPlant(ctx, id, 2, INVENTORY_BOX.x + 22, y + 2, 12);
    text(ctx, CROPS[id].name, INVENTORY_BOX.x + 36, y, 12, '#3a2c1e', '600');
    text(ctx, `x${state.seeds[id]}`, INVENTORY_BOX.x + 118, y, 12, '#2e5d23', '800', 'center');
    text(ctx, `x${state.harvested[id]}`, INVENTORY_BOX.x + INVENTORY_BOX.w - 14, y, 12, '#2e5d23', '800', 'right');
  });
  ctx.strokeStyle = '#e0d3b3';
  ctx.beginPath();
  ctx.moveTo(INVENTORY_BOX.x + 10, INVENTORY_BOX.y + 160);
  ctx.lineTo(INVENTORY_BOX.x + INVENTORY_BOX.w - 10, INVENTORY_BOX.y + 160);
  ctx.stroke();
  text(ctx, `Harvested ${state.harvestedTotal} crops  •  Earned ${state.totalEarned}c`, INVENTORY_BOX.x + 12, INVENTORY_BOX.y + 168, 11, '#5a4632', '700');
}

// --- Overlays ---
function dim(ctx) {
  ctx.fillStyle = 'rgba(20, 40, 16, 0.55)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
}

function modalBox(ctx, x, y, w, h) {
  ctx.fillStyle = '#fffdf0';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = '#2e5d23';
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawTitle(ctx, state) {
  dim(ctx);
  modalBox(ctx, 340, 110, 600, 470);
  text(ctx, 'SPROUT HOLLOW', 640, 168, 44, '#2e5d23', '800', 'center');
  text(ctx, 'A garden that rewards patience — and a good calendar.', 640, 208, 16, '#5a4632', '600', 'center');
  const lines = [
    'Plant seeds in the beds, water them, and harvest when ripe.',
    'Crops grow twice as fast — and sell for 50% more — in season.',
    'Radishes are quick cash, pumpkins are the autumn jackpot.',
    'Soil stays damp between days, so water carries over.',
    'Weeds sneak in overnight: pull them with the Harvest tool.',
    'Finish all 28 days (4 seasons) to see your year in review.',
  ];
  lines.forEach((line, i) => text(ctx, '•  ' + line, 640, 252 + i * 26, 14, '#3a2c1e', '600', 'center'));
  text(ctx, 'Mouse: click beds, shop and tools   •   Keys: 1-5 seeds, W water, H harvest, Space end day', 640, 432, 13, '#8a7a63', '600', 'center');
  ctx.fillStyle = '#2e5d23';
  roundRect(ctx, 520, 470, 240, 52, 12);
  ctx.fill();
  text(ctx, 'Start Gardening', 640, 497, 20, '#fff8e0', '800', 'center');
  text(ctx, 'Click anywhere to begin', 640, 548, 13, '#8a7a63', '600', 'center');
}

function drawSeasonSummary(ctx, state) {
  dim(ctx);
  const s = state.lastSeason;
  modalBox(ctx, 390, 170, 500, 330);
  text(ctx, `${s.name} — Season Summary`, 640, 218, 28, '#2e5d23', '800', 'center');
  text(ctx, `You earned ${s.earned} coins this season`, 640, 272, 18, '#3a2c1e', '700', 'center');
  text(ctx, `and harvested ${s.harvested} crops.`, 640, 300, 18, '#3a2c1e', '700', 'center');
  text(ctx, `Next up: ${seasonOf(state.day).name} — check the calendar`, 640, 336, 15, '#5a4632', '600', 'center');
  text(ctx, 'for which crops are in season now.', 640, 360, 15, '#5a4632', '600', 'center');
  ctx.fillStyle = '#2e5d23';
  roundRect(ctx, 520, 410, 240, 52, 12);
  ctx.fill();
  text(ctx, 'Keep Growing', 640, 437, 20, '#fff8e0', '800', 'center');
}

function drawYearSummary(ctx, state) {
  dim(ctx);
  modalBox(ctx, 340, 120, 600, 440);
  text(ctx, 'A Year in the Garden', 640, 176, 36, '#2e5d23', '800', 'center');
  text(ctx, 'Winter has come and the beds rest under frost.', 640, 214, 16, '#5a4632', '600', 'center');
  const rows = [
    ['Coins in the purse', `${state.coins}`],
    ['Coins earned all year', `${state.totalEarned}`],
    ['Crops harvested', `${state.harvestedTotal}`],
    ['Days gardened', '28'],
  ];
  rows.forEach(([label, value], i) => {
    const y = 258 + i * 34;
    text(ctx, label, 420, y, 17, '#3a2c1e', '600');
    text(ctx, value, 860, y, 17, '#2e5d23', '800', 'right');
  });
  let best = null;
  for (const id of CROP_ORDER) {
    if (!best || state.harvested[id] > state.harvested[best]) best = id;
  }
  text(ctx, best ? `Your best crop: ${CROPS[best].name} (x${state.harvested[best]})` : 'Plant something next year!', 640, 410, 16, '#5a4632', '700', 'center');
  ctx.fillStyle = '#2e5d23';
  roundRect(ctx, 520, 448, 240, 52, 12);
  ctx.fill();
  text(ctx, 'Play Again', 640, 475, 20, '#fff8e0', '800', 'center');
  text(ctx, 'Press R or click the button to start a new year', 640, 528, 13, '#8a7a63', '600', 'center');
}

function drawHelp(ctx, state) {
  dim(ctx);
  modalBox(ctx, 340, 130, 600, 420);
  text(ctx, 'How to Play', 640, 178, 30, '#2e5d23', '800', 'center');
  const lines = [
    '1. Pick a seed in the Seed Shop (click, or keys 1-5).',
    '2. Click a bed with the Plant tool to sow it.',
    '3. Switch to the Water tool (W) and click beds to soak them.',
    '4. Press Space or End Day: watered crops grow, soil dries slowly.',
    '5. When a crop shows READY!, harvest it with the Harvest tool (H).',
    '6. In-season crops grow 2x faster and sell for +50%.',
    '7. Rainy days water every bed for free. Weeds block beds — pull them.',
    '8. Survive all 4 seasons (28 days) for your year in review.',
  ];
  lines.forEach((line, i) => text(ctx, line, 420, 224 + i * 30, 15, '#3a2c1e', '600'));
  ctx.fillStyle = '#2e5d23';
  roundRect(ctx, 520, 478, 240, 48, 12);
  ctx.fill();
  text(ctx, 'Back to the Garden', 640, 503, 18, '#fff8e0', '800', 'center');
}

// --- Main draw ---
export function drawGame(ctx, state, now) {
  const season = seasonOf(state.day);
  // Sky + grass background.
  const sky = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(1, '#e8f3d8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  drawTopBar(ctx, state);

  // Garden panel: grass with a fence edge.
  ctx.fillStyle = '#69a84f';
  roundRect(ctx, GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h, 14);
  ctx.fill();
  ctx.strokeStyle = '#4a7d33';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Decorative flowers along the top edge of the garden.
  for (let i = 0; i < 12; i++) {
    const fx = GARDEN.x + 40 + i * 82;
    const fy = GARDEN.y + 12;
    ctx.fillStyle = ['#ff8fb3', '#ffd94d', '#ffffff'][i % 3];
    ctx.beginPath();
    ctx.arc(fx, fy, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const index = row * COLS + col;
      drawPlot(ctx, state.plots[index], col, row, state.hoverPlot === index, now);
    }
  }

  // Left panel sections.
  ctx.fillStyle = 'rgba(46, 93, 35, 0.12)';
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 12);
  ctx.fill();
  drawCalendar(ctx, state);
  drawTools(ctx, state);
  drawShop(ctx, state);
  drawInventory(ctx, state);

  // Toast message.
  if (state.message && Date.now() < state.messageUntil) {
    const w = Math.min(560, ctx.measureText(state.message).width + 40);
    ctx.fillStyle = 'rgba(46, 47, 35, 0.85)';
    roundRect(ctx, CANVAS_W / 2 - w / 2, CANVAS_H - 44, w, 32, 16);
    ctx.fill();
    text(ctx, state.message, CANVAS_W / 2, CANVAS_H - 27, 14, '#fff8e0', '700', 'center');
  }

  // Watering can (or other tool) drawn at the cursor, in hand.
  if (state.screen === 'play' && state.mouse.inside) {
    if (state.tool === 'water') drawWateringCan(ctx, state.mouse.x, state.mouse.y - 6, 1.1);
    else if (state.tool === 'plant') drawTrowel(ctx, state.mouse.x, state.mouse.y - 4, 1.1);
    else drawHand(ctx, state.mouse.x, state.mouse.y - 4, 1.1);
  }

  // Overlays.
  if (state.screen === 'title') drawTitle(ctx, state);
  else if (state.screen === 'season') drawSeasonSummary(ctx, state);
  else if (state.screen === 'year') drawYearSummary(ctx, state);
  else if (state.screen === 'help') drawHelp(ctx, state);
}

// Button rects the overlays use (shared with input handling).
export const TITLE_BUTTON = { x: 520, y: 470, w: 240, h: 52 };
export const SEASON_BUTTON = { x: 520, y: 410, w: 240, h: 52 };
export const YEAR_BUTTON = { x: 520, y: 448, w: 240, h: 52 };
export const HELP_BUTTON = { x: 520, y: 478, w: 240, h: 48 };
