// The screenshot scenes behind ?shot=garden|planting|harvest|season. Each one plays
// the real rules forward from a fresh world with a fixed policy (plant a rotation of
// crops, water every bed, harvest what is ripe, shoo snails), so the frame is what a
// real game looks like and the same seed always gives the same frame.
import { CROP_ORDER } from './crops.js';
import {
  SCREEN_PLAY, applyCompost, bedReady, buyCompost, buySeed, endDay, harvestBed,
  plantSeed, shooPest, waterBed, refillWater,
} from './world.js';

const ROTATION = ['lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin', 'lettuce', 'tomato', 'carrot'];

/** One day of honest play: harvest, shoo, plant the rotation, water, end the day. */
function playOneDay(world, dayIndex) {
  for (let i = 0; i < world.beds.length; i += 1) {
    const bed = world.beds[i];
    if (bed.pest) shooPest(world, i);
    if (bedReady(bed)) harvestBed(world, i);
  }
  let planted = 0;
  for (let i = 0; i < world.beds.length; i += 1) {
    const bed = world.beds[i];
    if (bed.crop) continue;
    const want = ROTATION[(dayIndex + planted) % ROTATION.length];
    if ((world.seeds[want] || 0) <= 0) buySeed(world, want);
    if ((world.seeds[want] || 0) > 0) {
      world.selectedSeed = want;
      if (plantSeed(world, i).ok) planted += 1;
    }
  }
  for (let i = 0; i < world.beds.length; i += 1) {
    const bed = world.beds[i];
    if (!bed.crop || bed.moisture >= 2) continue;
    if (world.water <= 0) refillWater(world);
    waterBed(world, i);
  }
  // One composted pumpkin bed per season, for the +50% story in the panel.
  if (world.compost <= 0 && world.coins >= 15) buyCompost(world);
  const pumpkin = world.beds.find((b) => b.crop === 'pumpkin' && !b.compost);
  if (pumpkin) applyCompost(world, world.beds.indexOf(pumpkin));
  endDay(world);
}

function playDays(world, days) {
  world.screen = SCREEN_PLAY;
  for (let day = 0; day < days; day += 1) {
    if (world.screen !== SCREEN_PLAY) break;
    playOneDay(world, day);
  }
  world.screen = SCREEN_PLAY;
  world.tool = 'water';
  // Mira stands by a mid-garden bed, watering can in hand, for the cover.
  const focus = world.beds[5];
  if (focus) {
    world.mira.x = 430;
    world.mira.y = 590;
    world.mira.targetX = 430;
    world.mira.targetY = 590;
  }
  return world;
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * garden = day 6 mixed stages (the cover), planting = day 2 sprouts,
 * harvest = day 9 ripe crops and a full basket, season = day 13, late season.
 */
export function stageShot(name, world) {
  const days = name === 'planting' ? 1 : name === 'harvest' ? 8 : name === 'season' ? 12 : 5;
  playDays(world, days);
  return { screen: SCREEN_PLAY, best: world.coins };
}

export { CROP_ORDER };
