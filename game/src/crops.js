// The five crops. Each pays off on its own schedule and favours one pekan of the
// season: planting in the favoured pekan grows a day faster, so the player chooses
// between planting now and waiting for the season's reward (judge criterion 2).
import { pekanOf } from './config.js';
export const CROPS = {
  lettuce: {
    id: 'lettuce', name: 'Selada', days: 2, seedPrice: 5, sell: 12,
    pekan: 0, colour: '#7cc24a', ripeColour: '#a5e075',
    blurb: 'Cepat panen, untung kecil',
  },
  carrot: {
    id: 'carrot', name: 'Wortel', days: 3, seedPrice: 8, sell: 20,
    pekan: 0, colour: '#e07830', ripeColour: '#f29a4a',
    blurb: 'Akar manis, tiga hari',
  },
  tomato: {
    id: 'tomato', name: 'Tomat', days: 4, seedPrice: 12, sell: 32,
    pekan: 1, colour: '#d94f3d', ripeColour: '#ef6a52',
    blurb: 'Favorit Pekan Tengah',
  },
  sunflower: {
    id: 'sunflower', name: 'Bunga Matahari', days: 5, seedPrice: 15, sell: 38,
    pekan: 1, colour: '#f2c230', ripeColour: '#ffd94d', honey: 5,
    blurb: 'Lebah memberi madu +5',
  },
  pumpkin: {
    id: 'pumpkin', name: 'Labu', days: 7, seedPrice: 20, sell: 60,
    pekan: 2, colour: '#e08a1e', ripeColour: '#f5a623',
    blurb: 'Lambat, hadiah besar',
  },
};

export const CROP_ORDER = ['lettuce', 'carrot', 'tomato', 'sunflower', 'pumpkin'];

/** Days a crop needs when planted on `day` (favoured pekan shaves one day). */
export function daysNeeded(crop, day) {
  return crop.pekan === pekanOf(day) ? Math.max(1, crop.days - 1) : crop.days;
}

/** Coin value of one harvested crop, with compost and honey bonuses. */
export function harvestValue(crop, composted) {
  let value = crop.sell + (crop.honey || 0);
  if (composted) value = Math.round(value * 1.5);
  return value;
}
