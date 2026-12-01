// Mouse and keyboard: clicking a bed plants, waters, composts or harvests with the
// active tool; the seed shop, pond, compost button and End Day button are hit-tested
// here against the same rects render.js draws.
import { FIELD, bedRect } from './config.js';
import { CROP_ORDER } from './crops.js';
import {
  SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, TOOL_COMPOST, TOOL_HARVEST, TOOL_WATER,
  applyCompost, buyCompost, buySeed, endDay, harvestBed, plantSeed, refillWater,
  shooPest, waterBed,
} from './world.js';
import {
  END_DAY_BUTTON, RESTART_BUTTON, START_BUTTON, compostBuyRect, pondRect, seedRowRect,
} from './render.js';
import {
  playCoin, playDay, playError, playHarvest, playPlant, playShoo, playWater, unlockAudio,
} from './audio.js';

function inside(x, y, r) {
  return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
}

function bedAt(x, y) {
  for (let i = 0; i < 12; i += 1) {
    if (inside(x, y, bedRect(i))) return i;
  }
  return -1;
}

/** Act on a bed with the current tool; returns true when something happened. */
export function actOnBed(world, index, sounds = true) {
  const bed = world.beds[index];
  const sound = (fn) => { if (sounds) fn(); };
  if (bed.pest) {
    const result = shooPest(world, index);
    if (result.ok) sound(playShoo);
    return result;
  }
  if (bed.crop && bed.progress >= 1) {
    const result = harvestBed(world, index);
    if (result.ok) { sound(playHarvest); sound(playCoin); }
    else sound(playError);
    return result;
  }
  if (world.tool === TOOL_WATER) {
    const result = waterBed(world, index);
    if (result.ok) sound(playWater);
    else sound(playError);
    return result;
  }
  if (world.tool === TOOL_COMPOST) {
    const result = applyCompost(world, index);
    if (!result.ok) sound(playError);
    return result;
  }
  if (world.tool === TOOL_HARVEST) {
    const result = harvestBed(world, index);
    if (result.ok) { sound(playHarvest); sound(playCoin); }
    else sound(playError);
    return result;
  }
  // Otherwise the active tool is a seed: plant it.
  const result = plantSeed(world, index);
  if (result.ok) sound(playPlant);
  else sound(playError);
  return result;
}

/** Handle a click at logical coordinates (x, y). */
export function handleClick(world, x, y) {
  unlockAudio();
  if (world.screen === SCREEN_TITLE) {
    if (inside(x, y, START_BUTTON)) {
      world.screen = SCREEN_PLAY;
      return { ok: true };
    }
    return { ok: false };
  }
  if (world.screen === SCREEN_OVER) {
    if (inside(x, y, RESTART_BUTTON)) return { ok: true, restart: true };
    return { ok: false };
  }
  if (inside(x, y, END_DAY_BUTTON)) {
    const summary = endDay(world);
    if (summary) playDay();
    return { ok: !!summary };
  }
  if (inside(x, y, pondRect())) {
    const result = refillWater(world);
    if (result.ok) playWater();
    else playError();
    return result;
  }
  if (inside(x, y, compostBuyRect())) {
    const result = buyCompost(world);
    if (result.ok) playCoin();
    else playError();
    return result;
  }
  for (let i = 0; i < CROP_ORDER.length; i += 1) {
    if (inside(x, y, seedRowRect(i))) {
      const id = CROP_ORDER[i];
      if (world.selectedSeed === id && (world.seeds[id] || 0) > 0) {
        // Clicking the selected seed again buys one more.
        const result = buySeed(world, id);
        if (result.ok) playCoin();
        else playError();
        return result;
      }
      if ((world.seeds[id] || 0) > 0) {
        world.selectedSeed = id;
        world.tool = id;
        return { ok: true };
      }
      const result = buySeed(world, id);
      if (result.ok) {
        world.selectedSeed = id;
        world.tool = id;
        playCoin();
      } else playError();
      return result;
    }
  }
  const bedIndex = bedAt(x, y);
  if (bedIndex >= 0) {
    // Walk Mira to the bed, then act.
    const r = bedRect(bedIndex);
    world.mira.targetX = r.x + r.w / 2;
    world.mira.targetY = r.y + r.h + 18;
    return actOnBed(world, bedIndex);
  }
  return { ok: false };
}

/** Handle a key press. Space ends the day; 1-5 pick seeds; W/C/H pick tools. */
export function handleKey(world, key) {
  if (world.screen === SCREEN_TITLE && (key === 'Enter' || key === ' ')) {
    world.screen = SCREEN_PLAY;
    return { ok: true };
  }
  if (world.screen === SCREEN_OVER && (key === 'Enter' || key === 'r' || key === 'R')) {
    return { ok: true, restart: true };
  }
  if (world.screen !== SCREEN_PLAY) return { ok: false };
  if (key === ' ' || key === 'Enter') {
    const summary = endDay(world);
    if (summary) playDay();
    return { ok: !!summary };
  }
  if (key >= '1' && key <= '5') {
    const id = CROP_ORDER[Number(key) - 1];
    if ((world.seeds[id] || 0) > 0) {
      world.selectedSeed = id;
      world.tool = id;
      return { ok: true };
    }
    playError();
    return { ok: false, why: `Tidak ada benih ${id}` };
  }
  const lower = key.toLowerCase();
  if (lower === 'w') { world.tool = TOOL_WATER; return { ok: true }; }
  if (lower === 'c') { world.tool = TOOL_COMPOST; return { ok: true }; }
  if (lower === 'h') { world.tool = TOOL_HARVEST; return { ok: true }; }
  if (lower === 'r') {
    const result = refillWater(world);
    if (result.ok) playWater();
    else playError();
    return result;
  }
  return { ok: false };
}

/** Convert a client event on the canvas to logical field coordinates. */
export function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * FIELD.width,
    y: ((clientY - rect.top) / rect.height) * FIELD.height,
  };
}
