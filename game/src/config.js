// Every tuning number, colour and layout rect in one place. The playfield is a fixed
// 1280x800 logical area; the renderer scales it to the window, so no rule below
// depends on the screen size.
export const FIELD = { width: 1280, height: 800 };

export const STEP = 1 / 60;

export const TOPBAR = { height: 56 };
export const GARDEN = { x: 0, y: 56, w: 860, h: 744 };
export const PANEL = { x: 860, y: 56, w: 420, h: 744 };

export const SEASON_DAYS = 14;
export const GOAL_COINS = 600;
export const START_COINS = 60;
export const CAN_CAPACITY = 6;
export const COMPOST_PRICE = 15;

/** Pekan = third of the season; each crop favours one pekan and grows a day faster in it. */
export function pekanOf(day) {
  return day <= 5 ? 0 : day <= 10 ? 1 : 2;
}
export const PEKAN_NAMES = ['Pekan Awal', 'Pekan Tengah', 'Pekan Akhir'];

export const BED = { w: 190, h: 128, gapX: 14, gapY: 16, x0: 28, y0: 150, cols: 4, rows: 3 };
export const BED_NAMES = [
  'Mawar A1', 'Melati A2', 'Lavender A3', 'Kenanga A4',
  'Mawar B1', 'Melati B2', 'Lavender B3', 'Kenanga B4',
  'Mawar C1', 'Melati C2', 'Lavender C3', 'Kenanga C4',
];
export function bedRect(index) {
  const col = index % BED.cols;
  const row = Math.floor(index / BED.cols);
  return {
    x: BED.x0 + col * (BED.w + BED.gapX),
    y: BED.y0 + row * (BED.h + BED.gapY),
    w: BED.w,
    h: BED.h,
  };
}

export const POND = { x: 28, y: 72, w: 220, h: 64 };
export const TREE = { x: 700, y: 66, w: 130, h: 76 };
export const COMPOST_HEAP = { x: 560, y: 640, w: 120, h: 80 };
export const BEEHIVE = { x: 700, y: 640, w: 110, h: 80 };

/** Panel sections, in draw order top to bottom. */
export const PANEL_LAYOUT = {
  mira: { y: 72, h: 74 },
  coins: { y: 154, h: 56 },
  calendar: { y: 218, h: 88 },
  seeds: { y: 314, h: 208 },
  harvest: { y: 530, h: 72 },
  tools: { y: 610, h: 52 },
  log: { y: 670, h: 114 },
};

export const PALETTE = {
  skyTop: '#f7c873',
  skyMid: '#f2a35e',
  skyLow: '#e07856',
  grass: '#7fae5a',
  grassDark: '#6b9a4b',
  path: '#d9b380',
  soilDry: '#b98a5e',
  soilMoist: '#8a5f3c',
  soilWet: '#6b4426',
  bedEdge: '#7a5230',
  panel: '#fff7e8',
  panelEdge: '#d9a066',
  panelDark: '#5a3d24',
  text: '#3d2b1a',
  muted: '#8a6a4a',
  accent: '#c96a2e',
  leaf: '#4e8f3a',
  water: '#5fb3d9',
  gold: '#e8a92c',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

export const BEST_KEY = 'taman-senja.best';
