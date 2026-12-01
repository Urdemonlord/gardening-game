// All drawing: the dusk garden, the beds and their crops, Mira with her watering
// can, the side panel, the top bar and the title / season-end screens. No rules
// here; world.js owns the state this reads.
import {
  BED, BED_NAMES, BEEHIVE, CAN_CAPACITY, COMPOST_HEAP, COMPOST_PRICE, FIELD,
  GOAL_COINS, GARDEN, PANEL, PANEL_LAYOUT, PEKAN_NAMES, POND, SEASON_DAYS,
  TOPBAR, TREE, bedRect, pekanOf,
} from './config.js';
import { CROPS, CROP_ORDER } from './crops.js';
import {
  WEATHER_NAMES, bedReady, bedStage, levelOf, totalHarvested,
} from './world.js';
import { FONT, PALETTE } from './config.js';

export const END_DAY_BUTTON = { x: 1128, y: 8, w: 132, h: 40 };
export const START_BUTTON = { x: 490, y: 560, w: 300, h: 56 };
export const RESTART_BUTTON = { x: 490, y: 600, w: 300, h: 56 };

function text(ctx, str, x, y, size, colour, weight = 400, align = 'left') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** The dusk sky, the setting sun and drifting clouds over the whole field. */
export function drawSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 320);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 320);
  // Setting sun over Danau Kaca.
  ctx.fillStyle = '#fff3c4';
  ellipse(ctx, 160, 118, 34, 34);
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ellipse(ctx, 160, 118, 52, 52);
  // Clouds drift slowly with time.
  ctx.fillStyle = 'rgba(255, 235, 205, 0.75)';
  for (let i = 0; i < 3; i += 1) {
    const cx = ((t * 6 + i * 430) % 1400) - 60;
    const cy = 52 + i * 34;
    ellipse(ctx, cx, cy, 46, 13);
    ellipse(ctx, cx + 30, cy + 5, 34, 11);
  }
  // Birds on their way home.
  ctx.strokeStyle = 'rgba(61, 43, 26, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const bx = 620 + i * 46 + Math.sin(t * 0.7 + i) * 8;
    const by = 66 + i * 16;
    ctx.beginPath();
    ctx.moveTo(bx - 8, by);
    ctx.quadraticCurveTo(bx, by - 6, bx + 8, by);
    ctx.stroke();
  }
}

function drawGrass(ctx) {
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(GARDEN.x, 150, GARDEN.w, GARDEN.h - 94);
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 26; i += 1) {
    const gx = 20 + ((i * 137) % 820);
    const gy = 600 + ((i * 61) % 160);
    ctx.fillRect(gx, gy, 26, 4);
  }
  // Worn path from the gate to the beds.
  ctx.fillStyle = PALETTE.path;
  ctx.fillRect(400, 580, 60, 220);
  ctx.fillStyle = 'rgba(122, 82, 48, 0.5)';
  for (let y = 600; y < 780; y += 34) ctx.fillRect(412, y, 36, 10);
}

/** Kolam Kaca, the pond Mira refills her watering can from (click it, or press R). */
export function drawPond(ctx, t) {
  ctx.fillStyle = '#3d7ea6';
  roundRect(ctx, POND.x, POND.y, POND.w, POND.h, 32);
  ctx.fill();
  ctx.fillStyle = PALETTE.water;
  roundRect(ctx, POND.x + 6, POND.y + 6, POND.w - 12, POND.h - 12, 26);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 2; i += 1) {
    ctx.beginPath();
    ctx.ellipse(POND.x + 138 + i * 34, POND.y + 42 + Math.sin(t + i * 2) * 3, 18, 5, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  text(ctx, 'Kolam Kaca', POND.x + 12, POND.y + 26, 15, '#eaf6ff', 700);
  text(ctx, 'klik: isi kendi', POND.x + 12, POND.y + 48, 12, '#d6ecf7');
  // A lily pad and one flower.
  ctx.fillStyle = '#4e8f3a';
  ellipse(ctx, POND.x + 178, POND.y + 44, 14, 7);
  ctx.fillStyle = '#f2a7c3';
  ellipse(ctx, POND.x + 178, POND.y + 40, 5, 5);
}

function drawTree(ctx) {
  ctx.fillStyle = '#6b4426';
  ctx.fillRect(TREE.x + 56, TREE.y + 34, 18, 42);
  ctx.fillStyle = '#3f7a2e';
  ellipse(ctx, TREE.x + 65, TREE.y + 30, 58, 34);
  ctx.fillStyle = '#4e8f3a';
  ellipse(ctx, TREE.x + 42, TREE.y + 40, 34, 22);
  ellipse(ctx, TREE.x + 90, TREE.y + 42, 30, 20);
  ctx.fillStyle = '#e07856';
  ellipse(ctx, TREE.x + 40, TREE.y + 34, 5, 5);
  ellipse(ctx, TREE.x + 88, TREE.y + 26, 5, 5);
  ellipse(ctx, TREE.x + 66, TREE.y + 48, 5, 5);
}

function drawBottomProps(ctx) {
  // Compost heap and beehive, the garden's two helpers.
  ctx.fillStyle = '#5a3d24';
  roundRect(ctx, COMPOST_HEAP.x, COMPOST_HEAP.y, COMPOST_HEAP.w, COMPOST_HEAP.h, 10);
  ctx.fill();
  ctx.fillStyle = '#7a5230';
  ellipse(ctx, COMPOST_HEAP.x + 60, COMPOST_HEAP.y + 26, 44, 18);
  ctx.fillStyle = '#4e8f3a';
  ellipse(ctx, COMPOST_HEAP.x + 40, COMPOST_HEAP.y + 18, 12, 6);
  ellipse(ctx, COMPOST_HEAP.x + 78, COMPOST_HEAP.y + 14, 10, 5);
  text(ctx, 'Kompos', COMPOST_HEAP.x + 34, COMPOST_HEAP.y + 66, 13, '#fff7e8', 700);
  ctx.fillStyle = '#c98a3d';
  roundRect(ctx, BEEHIVE.x, BEEHIVE.y + 10, BEEHIVE.w - 20, BEEHIVE.h - 24, 12);
  ctx.fill();
  ctx.fillStyle = '#8a5f3c';
  for (let i = 0; i < 3; i += 1) ctx.fillRect(BEEHIVE.x + 8, BEEHIVE.y + 24 + i * 14, BEEHIVE.w - 36, 4);
  text(ctx, 'Sarang Lebah', BEEHIVE.x + 6, BEEHIVE.y + 72, 13, PALETTE.text, 700);
  // Wildflower border along the bottom fence.
  const flowers = ['#f2a7c3', '#ffd94d', '#c9a7f2', '#ff8a7a'];
  for (let i = 0; i < 14; i += 1) {
    const fx = 30 + i * 58;
    const fy = 772;
    ctx.strokeStyle = '#4e8f3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx, fy - 14);
    ctx.stroke();
    ctx.fillStyle = flowers[i % flowers.length];
    ellipse(ctx, fx, fy - 18, 6, 6);
  }
  text(ctx, 'Taman Senja  •  tepi Danau Kaca', 28, 610, 15, PALETTE.text, 700);
}

/** One crop plant at its growth stage, drawn at (x, y) = soil line centre. */
export function drawPlant(ctx, crop, stage, x, y, t) {
  ctx.strokeStyle = '#3f7a2e';
  ctx.lineWidth = 3;
  if (stage === 0) {
    // Sprout: two small leaves.
    ctx.fillStyle = '#8fce62';
    ellipse(ctx, x - 7, y - 6, 8, 4);
    ellipse(ctx, x + 7, y - 6, 8, 4);
    return;
  }
  if (stage === 1) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 22);
    ctx.stroke();
    ctx.fillStyle = '#5da244';
    ellipse(ctx, x - 10, y - 12, 11, 5);
    ellipse(ctx, x + 10, y - 14, 11, 5);
    return;
  }
  if (stage === 2) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 34);
    ctx.stroke();
    ctx.fillStyle = '#4e8f3a';
    ellipse(ctx, x - 14, y - 18, 14, 7);
    ellipse(ctx, x + 14, y - 22, 14, 7);
    ellipse(ctx, x, y - 30, 10, 6);
    ctx.fillStyle = crop.colour;
    ellipse(ctx, x - 6, y - 38, 5, 5);
    ellipse(ctx, x + 7, y - 36, 5, 5);
    return;
  }
  // Stage 3, ripe: the crop itself, recognisable at a glance.
  if (crop.id === 'sunflower') {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 52);
    ctx.stroke();
    ctx.fillStyle = '#4e8f3a';
    ellipse(ctx, x - 13, y - 26, 13, 6);
    ctx.fillStyle = crop.ripeColour;
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ellipse(ctx, x + Math.cos(a) * 16, y - 58 + Math.sin(a) * 16, 8, 5);
    }
    ctx.fillStyle = '#7a4a1e';
    ellipse(ctx, x, y - 58, 13, 13);
    return;
  }
  if (crop.id === 'pumpkin') {
    ctx.fillStyle = crop.ripeColour;
    ellipse(ctx, x, y - 16, 30, 22);
    ctx.strokeStyle = '#c96a1e';
    ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.ellipse(x + i * 12, y - 16, 8, 20, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = '#3f7a2e';
    ctx.beginPath();
    ctx.moveTo(x, y - 36);
    ctx.quadraticCurveTo(x + 8, y - 46, x + 14, y - 42);
    ctx.stroke();
    return;
  }
  if (crop.id === 'carrot') {
    ctx.fillStyle = '#4e8f3a';
    ellipse(ctx, x - 8, y - 26, 9, 4);
    ellipse(ctx, x + 8, y - 26, 9, 4);
    ellipse(ctx, x, y - 30, 7, 4);
    ctx.fillStyle = crop.ripeColour;
    ctx.beginPath();
    ctx.moveTo(x - 11, y - 16);
    ctx.lineTo(x + 11, y - 16);
    ctx.lineTo(x, y + 2);
    ctx.closePath();
    ctx.fill();
    return;
  }
  if (crop.id === 'tomato') {
    ctx.fillStyle = '#3f7a2e';
    ellipse(ctx, x - 12, y - 20, 15, 10);
    ellipse(ctx, x + 12, y - 24, 14, 9);
    ctx.fillStyle = crop.ripeColour;
    ellipse(ctx, x - 10, y - 30, 8, 8);
    ellipse(ctx, x + 9, y - 32, 8, 8);
    ellipse(ctx, x, y - 22, 8, 8);
    return;
  }
  // Lettuce: a round leafy head.
  ctx.fillStyle = crop.ripeColour;
  ellipse(ctx, x, y - 14, 24, 15);
  ctx.fillStyle = crop.colour;
  ellipse(ctx, x - 10, y - 18, 11, 8);
  ellipse(ctx, x + 10, y - 18, 11, 8);
  ellipse(ctx, x, y - 24, 11, 8);
}

/** One garden bed: soil by moisture, its crop at its stage, pest, compost, sparkle. */
export function drawBed(ctx, world, index, t) {
  const bed = world.beds[index];
  const r = bedRect(index);
  const soil = [PALETTE.soilDry, PALETTE.soilMoist, PALETTE.soilWet][bed.moisture];
  ctx.fillStyle = PALETTE.bedEdge;
  roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 10);
  ctx.fill();
  ctx.fillStyle = soil;
  roundRect(ctx, r.x, r.y, r.w, r.h, 8);
  ctx.fill();
  // Furrows.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.14)';
  ctx.lineWidth = 3;
  for (let i = 1; i < 4; i += 1) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + (r.h / 4) * i);
    ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * i);
    ctx.stroke();
  }
  // Bed name tag.
  text(ctx, bed.name, r.x + 10, r.y + 18, 13, 'rgba(255, 247, 232, 0.9)', 700);
  const cx = r.x + r.w / 2;
  const soilY = r.y + r.h - 26;
  if (bed.crop) {
    const crop = CROPS[bed.crop];
    drawPlant(ctx, crop, bedStage(bed), cx, soilY, t);
    if (bed.compost) {
      text(ctx, 'kompos +50%', r.x + 10, r.y + r.h - 8, 11, '#ffe9a8', 700);
    }
    if (bedReady(bed)) {
      // Golden sparkle: this bed is ready to harvest.
      const s = 0.6 + 0.4 * Math.sin(t * 4);
      ctx.fillStyle = `rgba(255, 217, 77, ${s})`;
      const sx = r.x + r.w - 22;
      const sy = r.y + 22;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 10);
      ctx.lineTo(sx + 3, sy - 3);
      ctx.lineTo(sx + 10, sy);
      ctx.lineTo(sx + 3, sy + 3);
      ctx.lineTo(sx, sy + 10);
      ctx.lineTo(sx - 3, sy + 3);
      ctx.lineTo(sx - 10, sy);
      ctx.lineTo(sx - 3, sy - 3);
      ctx.closePath();
      ctx.fill();
      text(ctx, 'SIAP PANEN', cx, r.y + 34, 13, '#ffe9a8', 700, 'center');
    } else {
      const daysLeft = Math.max(0, bed.needed - Math.floor(bed.progress * bed.needed));
      text(ctx, `${crop.name} • ${daysLeft} hari lagi`, cx, r.y + 34, 12, 'rgba(255, 247, 232, 0.95)', 700, 'center');
    }
    if (bed.pest) {
      // Snail: click it to shoo it away.
      const px = r.x + 26;
      const py = soilY - 4;
      ctx.fillStyle = '#8a6a4a';
      ellipse(ctx, px, py, 12, 7);
      ctx.fillStyle = '#c98a5e';
      ctx.beginPath();
      ctx.arc(px + 2, py - 6, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8a5f3c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px + 2, py - 6, 4, 0, Math.PI * 2);
      ctx.stroke();
      text(ctx, 'siput!', px + 18, py - 2, 12, '#fff7e8', 700);
    }
  } else {
    const moistureName = ['kering', 'lembab', 'basah'][bed.moisture];
    text(ctx, bed.withered ? 'layu, tanam lagi' : `kosong • tanah ${moistureName}`, cx, r.y + 62, 13, 'rgba(255, 247, 232, 0.85)', 400, 'center');
    text(ctx, 'klik: tanam', cx, r.y + 84, 12, 'rgba(255, 247, 232, 0.65)', 400, 'center');
  }
}

/** Mira, the gardener: straw hat, teal dress, and the watering can in her hand. */
export function drawMira(ctx, world, t) {
  const m = world.mira;
  const facing = m.targetX >= m.x ? 1 : -1;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  ellipse(ctx, m.x, m.y + 2, 20, 6);
  // Dress.
  ctx.fillStyle = '#2e7d6b';
  ctx.beginPath();
  ctx.moveTo(m.x - 12, m.y - 22);
  ctx.lineTo(m.x + 12, m.y - 22);
  ctx.lineTo(m.x + 17, m.y + 2);
  ctx.lineTo(m.x - 17, m.y + 2);
  ctx.closePath();
  ctx.fill();
  // Head and straw hat.
  ctx.fillStyle = '#f2c9a0';
  ellipse(ctx, m.x, m.y - 30, 10, 10);
  ctx.fillStyle = '#e8c96a';
  ellipse(ctx, m.x, m.y - 36, 17, 5);
  ctx.beginPath();
  ctx.arc(m.x, m.y - 37, 9, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#c96a2e';
  ctx.fillRect(m.x - 9, m.y - 40, 18, 3);
  // The watering can in her hand, spout forward, with drips when she waters.
  const canX = m.x + facing * 16;
  const canY = m.y - 14;
  ctx.fillStyle = '#5f8f6b';
  roundRect(ctx, canX - 8, canY - 6, 16, 12, 4);
  ctx.fill();
  ctx.strokeStyle = '#4a7054';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(canX + facing * 8, canY - 2);
  ctx.lineTo(canX + facing * 20, canY + 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(canX - 8, canY - 2, 5, Math.PI * 0.5, Math.PI * 1.5);
  ctx.stroke();
  if (world.tool === 'water') {
    ctx.fillStyle = 'rgba(95, 179, 217, 0.9)';
    for (let i = 0; i < 3; i += 1) {
      const dropY = canY + 8 + ((t * 40 + i * 12) % 26);
      ellipse(ctx, canX + facing * (20 + i * 2), dropY, 2, 3);
    }
  }
}

/** Bees visit the sunflowers, drawn only when at least one is planted. */
function drawBees(ctx, world, t) {
  const hasSunflower = world.beds.some((b) => b.crop === 'sunflower');
  if (!hasSunflower) return;
  for (let i = 0; i < 2; i += 1) {
    const bx = 300 + i * 180 + Math.sin(t * 1.3 + i * 2.4) * 40;
    const by = 250 + Math.cos(t * 1.7 + i) * 18;
    ctx.fillStyle = '#3d2b1a';
    ellipse(ctx, bx, by, 5, 4);
    ctx.fillStyle = '#ffd94d';
    ctx.fillRect(bx - 2, by - 3, 4, 6);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ellipse(ctx, bx - 3, by - 6, 4, 2);
  }
}

/* ---- side panel ---- */

function panelCard(ctx, y, h) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, PANEL.x + 12, y, PANEL.w - 24, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function sectionTitle(ctx, label, y) {
  text(ctx, label, PANEL.x + 24, y, 14, PALETTE.accent, 700);
}

/** Seed shop row rects, shared with input.js (buy on click, select on click). */
export function seedRowRect(i) {
  return { x: PANEL.x + 20, y: PANEL_LAYOUT.seeds.y + 26 + i * 36, w: PANEL.w - 40, h: 34 };
}
export function compostBuyRect() {
  return { x: PANEL.x + 268, y: PANEL_LAYOUT.tools.y + 8, w: 128, h: 36 };
}
export function pondRect() {
  return { x: POND.x, y: POND.y, w: POND.w, h: POND.h };
}

function drawMiraCard(ctx, world) {
  const { y, h } = PANEL_LAYOUT.mira;
  panelCard(ctx, y, h);
  text(ctx, 'MIRA', PANEL.x + 24, y + 26, 19, PALETTE.text, 800);
  text(ctx, 'Penjaga Kebun Senja', PANEL.x + 24, y + 48, 13, PALETTE.muted);
  text(ctx, `Level ${levelOf(world)}`, PANEL.x + 24, y + 66, 13, PALETTE.text, 700);
  text(ctx, `${WEATHER_NAMES[world.weather[Math.min(world.day, SEASON_DAYS) - 1]] || 'Cerah'} • Hari ${Math.min(world.day, SEASON_DAYS)}/${SEASON_DAYS}`, PANEL.x + 220, y + 26, 13, PALETTE.text, 700);
  text(ctx, `${PEKAN_NAMES[pekanOf(Math.min(world.day, SEASON_DAYS))]} • Musim Semi`, PANEL.x + 220, y + 48, 13, PALETTE.muted);
  text(ctx, `Panen: ${totalHarvested(world)}`, PANEL.x + 220, y + 66, 13, PALETTE.text, 700);
}

function drawCoinsCard(ctx, world) {
  const { y, h } = PANEL_LAYOUT.coins;
  panelCard(ctx, y, h);
  text(ctx, `🪙 ${world.coins} koin`, PANEL.x + 24, y + 28, 19, PALETTE.text, 800);
  text(ctx, `Target musim: ${GOAL_COINS} koin`, PANEL.x + 24, y + 48, 13, PALETTE.muted);
  const frac = Math.min(1, world.coins / GOAL_COINS);
  ctx.fillStyle = '#e8d5b5';
  roundRect(ctx, PANEL.x + 220, y + 14, 160, 16, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.gold;
  roundRect(ctx, PANEL.x + 220, y + 14, 160 * frac, 16, 8);
  ctx.fill();
  text(ctx, `${Math.round(frac * 100)}%`, PANEL.x + 388, y + 28, 13, PALETTE.text, 700);
}

function drawCalendar(ctx, world) {
  const { y, h } = PANEL_LAYOUT.calendar;
  panelCard(ctx, y, h);
  sectionTitle(ctx, 'KALENDER MUSIM SEMI', y + 20);
  const cellW = 50;
  const cellH = 30;
  for (let d = 1; d <= SEASON_DAYS; d += 1) {
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const cx = PANEL.x + 24 + col * (cellW + 4);
    const cy = y + 28 + row * (cellH + 4);
    const isToday = d === Math.min(world.day, SEASON_DAYS);
    const isPast = d < world.day;
    ctx.fillStyle = isToday ? PALETTE.accent : isPast ? '#e8d5b5' : '#f7ead2';
    roundRect(ctx, cx, cy, cellW, cellH, 6);
    ctx.fill();
    if (isToday) {
      ctx.strokeStyle = '#8a4a1e';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    const icon = world.weather[d - 1] === 'rain' ? '🌧' : world.weather[d - 1] === 'cloud' ? '☁' : '☀';
    text(ctx, `${d}`, cx + 6, cy + 14, 12, isToday ? '#fff7e8' : PALETTE.text, 700);
    text(ctx, icon, cx + 28, cy + 20, 13, isToday ? '#fff7e8' : PALETTE.text);
  }
}

function drawSeeds(ctx, world) {
  const { y } = PANEL_LAYOUT.seeds;
  panelCard(ctx, y, PANEL_LAYOUT.seeds.h);
  sectionTitle(ctx, 'TOKO BENIH — klik beli, klik lagi pilih', y + 20);
  CROP_ORDER.forEach((id, i) => {
    const crop = CROPS[id];
    const r = seedRowRect(i);
    const selected = world.selectedSeed === id;
    ctx.fillStyle = selected ? '#ffe9c4' : '#f7ead2';
    roundRect(ctx, r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = PALETTE.accent;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.fillStyle = crop.colour;
    ellipse(ctx, r.x + 16, r.y + 17, 9, 9);
    text(ctx, `${i + 1}. ${crop.name}`, r.x + 32, r.y + 15, 14, PALETTE.text, 700);
    text(ctx, `${crop.days} hari • ${crop.seedPrice} koin • jual ${crop.sell}`, r.x + 32, r.y + 29, 11, PALETTE.muted);
    text(ctx, `x${world.seeds[id] || 0}`, r.x + r.w - 46, r.y + 22, 15, PALETTE.text, 700);
    if (crop.pekan === pekanOf(Math.min(world.day, SEASON_DAYS))) {
      text(ctx, '★ musimnya!', r.x + r.w - 152, r.y + 22, 12, PALETTE.accent, 700);
    }
  });
}

function drawHarvest(ctx, world) {
  const { y, h } = PANEL_LAYOUT.harvest;
  panelCard(ctx, y, h);
  sectionTitle(ctx, 'KERANJANG PANEN', y + 20);
  const short = { lettuce: 'Selada', carrot: 'Wortel', tomato: 'Tomat', sunflower: 'B. Matahari', pumpkin: 'Labu' };
  const parts = CROP_ORDER.filter((id) => world.harvested[id] > 0)
    .map((id) => `${short[id]} x${world.harvested[id]}`);
  if (parts.length === 0) {
    text(ctx, 'Belum ada panen. Tanam dan siram dulu!', PANEL.x + 24, y + 46, 13, PALETTE.text);
    text(ctx, `Total hasil jual: ${world.earned} koin`, PANEL.x + 24, y + 64, 12, PALETTE.muted);
    return;
  }
  const line = parts.join('  •  ');
  // Wrap onto two lines when the basket gets full.
  const words = line.split('  •  ');
  let line1 = '';
  let line2 = '';
  for (const word of words) {
    if ((line1 + word).length <= 34) line1 += (line1 ? '  •  ' : '') + word;
    else line2 += (line2 ? '  •  ' : '') + word;
  }
  text(ctx, line1, PANEL.x + 24, y + 42, 13, PALETTE.text);
  if (line2) text(ctx, line2, PANEL.x + 24, y + 62, 13, PALETTE.text);
  else text(ctx, `Total hasil jual: ${world.earned} koin`, PANEL.x + 24, y + 64, 12, PALETTE.muted);
  if (line2) text(ctx, `Total hasil jual: ${world.earned} koin`, PANEL.x + 260, y + 62, 12, PALETTE.muted);
}

function drawTools(ctx, world) {
  const { y, h } = PANEL_LAYOUT.tools;
  panelCard(ctx, y, h);
  const waterFrac = world.water / CAN_CAPACITY;
  text(ctx, '💧 Kendi', PANEL.x + 24, y + 24, 14, PALETTE.text, 700);
  ctx.fillStyle = '#d6ecf7';
  roundRect(ctx, PANEL.x + 96, y + 10, 110, 16, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.water;
  roundRect(ctx, PANEL.x + 96, y + 10, 110 * waterFrac, 16, 8);
  ctx.fill();
  text(ctx, `${world.water}/${CAN_CAPACITY}`, PANEL.x + 212, y + 24, 13, PALETTE.text, 700);
  text(ctx, `Kompos x${world.compost}`, PANEL.x + 24, y + 46, 13, PALETTE.text, 700);
  const buy = compostBuyRect();
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 8);
  ctx.fill();
  text(ctx, `+ Kompos ${COMPOST_PRICE} koin`, buy.x + 10, buy.y + 23, 13, '#fff7e8', 700);
}

function drawLog(ctx, world) {
  const { y, h } = PANEL_LAYOUT.log;
  panelCard(ctx, y, h);
  sectionTitle(ctx, 'CATATAN KEBUN', y + 20);
  text(ctx, `Tujuan: kumpulkan ${GOAL_COINS} koin sebelum Hari ${SEASON_DAYS} berakhir.`, PANEL.x + 24, y + 40, 12, PALETTE.text);
  world.log.slice(-3).forEach((line, i) => {
    text(ctx, `• ${line}`, PANEL.x + 24, y + 60 + i * 17, 12, PALETTE.muted);
  });
}

export function drawPanel(ctx, world) {
  drawMiraCard(ctx, world);
  drawCoinsCard(ctx, world);
  drawCalendar(ctx, world);
  drawSeeds(ctx, world);
  drawHarvest(ctx, world);
  drawTools(ctx, world);
  drawLog(ctx, world);
}

/* ---- top bar, title, season end ---- */

function drawTopBar(ctx, world) {
  ctx.fillStyle = '#3d2b1a';
  ctx.fillRect(0, 0, FIELD.width, TOPBAR.height);
  text(ctx, 'TAMAN SENJA', 24, 36, 24, '#ffe9a8', 800);
  text(ctx, 'kebun di tepi Danau Kaca', 248, 35, 14, '#d9a066');
  text(ctx, `Hari ${Math.min(world.day, SEASON_DAYS)} / ${SEASON_DAYS}  •  Musim Semi  •  ${WEATHER_NAMES[world.weather[Math.min(world.day, SEASON_DAYS) - 1]]}`, 560, 36, 16, '#fff7e8', 700);
  text(ctx, `🪙 ${world.coins}`, 980, 36, 17, '#ffe9a8', 700);
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, END_DAY_BUTTON.x, END_DAY_BUTTON.y, END_DAY_BUTTON.w, END_DAY_BUTTON.h, 9);
  ctx.fill();
  text(ctx, 'Akhiri Hari ⏎', END_DAY_BUTTON.x + 14, END_DAY_BUTTON.y + 26, 15, '#fff7e8', 700);
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(61, 43, 26, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 340, 150, 600, 470, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, 'TAMAN SENJA', 640, 220, 44, PALETTE.accent, 800, 'center');
  text(ctx, 'Kebun di tepi Danau Kaca', 640, 252, 18, PALETTE.muted, 400, 'center');
  const lines = [
    'Kamu Mira, penjaga kebun. Musim Semi hanya 14 hari.',
    'Tanam benih di 12 bed, siram dengan kendi, usir siput,',
    'panen dan jual sampai 600 koin sebelum musim berakhir.',
    '',
    'Klik bed untuk tanam / siram / panen.  1-5 pilih benih,',
    'W kendi, C kompos, H panen, R isi air di kolam, Spasi akhiri hari.',
    'Tiap tanaman punya pekan favorit: tanam di pekannya, tumbuh sehari lebih cepat.',
  ];
  lines.forEach((line, i) => text(ctx, line, 640, 296 + i * 26, 15, PALETTE.text, 400, 'center'));
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, START_BUTTON.x, START_BUTTON.y, START_BUTTON.w, START_BUTTON.h, 12);
  ctx.fill();
  text(ctx, 'Mulai Berkebun', START_BUTTON.x + 150, START_BUTTON.y + 36, 20, '#fff7e8', 700, 'center');
}

function drawOver(ctx, world) {
  ctx.fillStyle = 'rgba(61, 43, 26, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 340, 120, 600, 500, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  const won = world.won;
  text(ctx, won ? 'PANEN RAYA!' : 'MUSIM BERAKHIR', 640, 190, 40, won ? '#4e8f3a' : PALETTE.accent, 800, 'center');
  text(ctx, won
    ? `Mira mengumpulkan ${world.coins} koin. Taman Senja hidup lagi.`
    : `Mira mengumpulkan ${world.coins} koin dari target ${GOAL_COINS}. Musim depan coba lagi!`,
    640, 226, 16, PALETTE.text, 400, 'center');
  const rows = [
    ['Koin akhir', `${world.coins}`],
    ['Total panen', `${totalHarvested(world)} tanaman`],
    ['Benih ditanam', `${world.planted}`],
    ['Bed disiram', `${world.watered} kali`],
    ['Siput diusir', `${world.pestsShooed}`],
    ['Hasil jual', `${world.earned} koin`],
  ];
  rows.forEach(([label, value], i) => {
    const y = 272 + i * 30;
    text(ctx, label, 420, y, 16, PALETTE.muted);
    text(ctx, value, 860, y, 16, PALETTE.text, 700, 'right');
  });
  ctx.fillStyle = PALETTE.accent;
  roundRect(ctx, RESTART_BUTTON.x, RESTART_BUTTON.y, RESTART_BUTTON.w, RESTART_BUTTON.h, 12);
  ctx.fill();
  text(ctx, 'Berkebun Lagi', RESTART_BUTTON.x + 150, RESTART_BUTTON.y + 36, 20, '#fff7e8', 700, 'center');
}

/* ---- frame ---- */

/** Draw one frame of the game at time `t` (seconds). */
export function render(ctx, world, t) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawSky(ctx, t);
  drawGrass(ctx);
  drawPond(ctx, t);
  drawTree(ctx);
  for (let i = 0; i < world.beds.length; i += 1) drawBed(ctx, world, i, t);
  drawBottomProps(ctx);
  drawBees(ctx, world, t);
  drawMira(ctx, world, t);
  drawPanel(ctx, world);
  drawTopBar(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world);
  if (world.screen === 'over') drawOver(ctx, world);
}
