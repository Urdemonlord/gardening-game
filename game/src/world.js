// The garden's state and rules: planting, watering, growth across days, pests,
// harvest and the season's end. No drawing here; render.js reads this state.
import {
  BED_NAMES, CAN_CAPACITY, COMPOST_PRICE, GOAL_COINS, SEASON_DAYS, START_COINS,
} from './config.js';
import { CROP_ORDER, CROPS, daysNeeded, harvestValue } from './crops.js';
import { createRandom } from './random.js';

export const WEATHER_SUN = 'sun';
export const WEATHER_CLOUD = 'cloud';
export const WEATHER_RAIN = 'rain';
export const WEATHER_NAMES = { sun: 'Cerah', cloud: 'Berawan', rain: 'Hujan' };

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

export const TOOL_WATER = 'water';
export const TOOL_COMPOST = 'compost';
export const TOOL_HARVEST = 'harvest';

export function createWorld(seed) {
  const random = createRandom(seed);
  // One weather roll per day, fixed by the seed: rain waters every bed for free.
  const weather = [];
  for (let day = 1; day <= SEASON_DAYS; day += 1) {
    const roll = random();
    weather.push(roll < 0.22 ? WEATHER_RAIN : roll < 0.45 ? WEATHER_CLOUD : WEATHER_SUN);
  }
  return {
    seed,
    random,
    weather,
    day: 1,
    coins: START_COINS,
    water: CAN_CAPACITY,
    compost: 0,
    seeds: { lettuce: 2, carrot: 1, tomato: 1, sunflower: 0, pumpkin: 0 },
    harvested: { lettuce: 0, carrot: 0, tomato: 0, sunflower: 0, pumpkin: 0 },
    earned: 0,
    planted: 0,
    watered: 0,
    pestsShooed: 0,
    mira: { x: 430, y: 620, targetX: 430, targetY: 620 },
    tool: TOOL_WATER,
    selectedSeed: 'lettuce',
    log: ['Selamat datang di Taman Senja, Mira!', 'Tanam benih, siram tiap hari, panen sebelum Hari 14.'],
    screen: SCREEN_TITLE,
    won: false,
    beds: BED_NAMES.map((name) => ({
      name, crop: null, progress: 0, needed: 0, moisture: 1, compost: false,
      pest: false, pestDays: 0, withered: false,
    })),
  };
}

/** 0 dry, 1 moist, 2 wet. Growth only happens on moist or wet soil. */
export function bedStage(bed) {
  if (!bed.crop) return -1;
  if (bed.progress >= 1) return 3;
  return Math.min(2, Math.floor(bed.progress * 3));
}

export function bedReady(bed) {
  return bed.crop !== null && bed.progress >= 1;
}

export function log(world, text) {
  world.log.push(text);
  if (world.log.length > 5) world.log.shift();
}

export function plantSeed(world, index) {
  const bed = world.beds[index];
  if (bed.crop) return { ok: false, why: 'Bed sudah ditanami' };
  const id = world.selectedSeed;
  if ((world.seeds[id] || 0) <= 0) return { ok: false, why: `Tidak ada benih ${CROPS[id].name}` };
  world.seeds[id] -= 1;
  bed.crop = id;
  bed.progress = 0;
  bed.needed = daysNeeded(CROPS[id], world.day);
  bed.compost = false;
  bed.pest = false;
  bed.pestDays = 0;
  bed.withered = false;
  world.planted += 1;
  log(world, `${CROPS[id].name} ditanam di ${bed.name} (${bed.needed} hari).`);
  return { ok: true };
}

export function waterBed(world, index) {
  const bed = world.beds[index];
  if (world.water <= 0) return { ok: false, why: 'Kendi kosong, isi di Kolam Kaca (R)' };
  if (bed.moisture >= 2) return { ok: false, why: 'Tanah sudah basah' };
  world.water -= 1;
  bed.moisture += 1;
  world.watered += 1;
  log(world, `${bed.name} disiram (${['kering', 'lembab', 'basah'][bed.moisture]}).`);
  return { ok: true };
}

export function applyCompost(world, index) {
  const bed = world.beds[index];
  if (!bed.crop) return { ok: false, why: 'Tidak ada tanaman di bed ini' };
  if (bed.compost) return { ok: false, why: 'Bed ini sudah dikompos' };
  if (world.compost <= 0) return { ok: false, why: 'Tidak ada kompos, beli dulu (15 koin)' };
  world.compost -= 1;
  bed.compost = true;
  log(world, `Kompos ditabur di ${bed.name}: panen +50%.`);
  return { ok: true };
}

export function harvestBed(world, index) {
  const bed = world.beds[index];
  if (!bedReady(bed)) return { ok: false, why: 'Belum siap panen' };
  const crop = CROPS[bed.crop];
  const value = harvestValue(crop, bed.compost);
  world.coins += value;
  world.earned += value;
  world.harvested[bed.crop] += 1;
  log(world, `${crop.name} dipanen dari ${bed.name}: +${value} koin.`);
  bed.crop = null;
  bed.progress = 0;
  bed.needed = 0;
  bed.compost = false;
  bed.pest = false;
  bed.pestDays = 0;
  if (world.coins >= GOAL_COINS && world.screen === SCREEN_PLAY) {
    world.won = true;
    world.screen = SCREEN_OVER;
    log(world, `Target ${GOAL_COINS} koin tercapai!`);
  }
  return { ok: true, value };
}

export function shooPest(world, index) {
  const bed = world.beds[index];
  if (!bed.pest) return { ok: false, why: 'Tidak ada hama' };
  bed.pest = false;
  bed.pestDays = 0;
  world.pestsShooed += 1;
  log(world, `Siput diusir dari ${bed.name}.`);
  return { ok: true };
}

export function refillWater(world) {
  if (world.water >= CAN_CAPACITY) return { ok: false, why: 'Kendi sudah penuh' };
  world.water = CAN_CAPACITY;
  log(world, 'Kendi diisi penuh di Kolam Kaca.');
  return { ok: true };
}

export function buySeed(world, id) {
  const crop = CROPS[id];
  if (world.coins < crop.seedPrice) return { ok: false, why: `Koin kurang untuk benih ${crop.name}` };
  world.coins -= crop.seedPrice;
  world.seeds[id] = (world.seeds[id] || 0) + 1;
  log(world, `Beli benih ${crop.name} (-${crop.seedPrice} koin).`);
  return { ok: true };
}

export function buyCompost(world) {
  if (world.coins < COMPOST_PRICE) return { ok: false, why: 'Koin kurang untuk kompos' };
  world.coins -= COMPOST_PRICE;
  world.compost += 1;
  log(world, `Beli kompos (-${COMPOST_PRICE} koin).`);
  return { ok: true };
}

/** End the day: crops grow on watered soil, soil dries one step, pests arrive or
 *  wither a neglected crop, rain waters everything. Returns the day's summary. */
export function endDay(world) {
  if (world.screen !== SCREEN_PLAY) return null;
  const todayWeather = world.weather[world.day - 1];
  const events = [];
  for (const bed of world.beds) {
    if (todayWeather === WEATHER_RAIN) bed.moisture = 2;
    if (bed.crop) {
      if (bed.moisture > 0) {
        const boost = bed.moisture === 2 ? 1.25 : 1;
        bed.progress = Math.min(1, bed.progress + (boost / bed.needed));
        if (bedReady(bed)) events.push(`${CROPS[bed.crop].name} di ${bed.name} siap panen.`);
      } else {
        events.push(`${CROPS[bed.crop].name} di ${bed.name} kehausan, tidak tumbuh.`);
      }
      if (bed.pest) {
        bed.pestDays += 1;
        if (bed.pestDays >= 2) {
          events.push(`${CROPS[bed.crop].name} di ${bed.name} layu dimakan siput!`);
          bed.crop = null;
          bed.progress = 0;
          bed.needed = 0;
          bed.compost = false;
          bed.pest = false;
          bed.pestDays = 0;
          bed.withered = true;
        }
      }
    }
    bed.moisture = Math.max(0, bed.moisture - 1);
    if (todayWeather === WEATHER_RAIN) bed.moisture = 2;
  }
  // A snail may move in overnight, on a random planted bed.
  if (world.random() < 0.45) {
    const planted = world.beds.filter((b) => b.crop && !b.pest);
    if (planted.length > 0) {
      const bed = planted[Math.floor(world.random() * planted.length)];
      bed.pest = true;
      bed.pestDays = 0;
      events.push(`Siput muncul di ${bed.name}, usir sebelum layu!`);
    }
  }
  if (todayWeather === WEATHER_RAIN) events.push('Hujan menyiram semua bed.');
  world.day += 1;
  for (const event of events.slice(0, 3)) log(world, event);
  if (world.day > SEASON_DAYS) {
    world.screen = SCREEN_OVER;
    world.won = world.coins >= GOAL_COINS;
    log(world, world.won ? 'Musim berakhir: target tercapai!' : 'Musim berakhir.');
  }
  return { weather: todayWeather, events };
}

/** Move Mira one step toward her target (called every frame). */
export function stepMira(world, dt) {
  const mira = world.mira;
  const dx = mira.targetX - mira.x;
  const dy = mira.targetY - mira.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 2) return;
  const speed = 260 * dt;
  const move = Math.min(dist, speed);
  mira.x += (dx / dist) * move;
  mira.y += (dy / dist) * move;
}

export function totalHarvested(world) {
  return CROP_ORDER.reduce((sum, id) => sum + world.harvested[id], 0);
}

export function levelOf(world) {
  return 1 + Math.floor(totalHarvested(world) / 8);
}
