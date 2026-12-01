// Game state: the garden beds, the seed and harvest inventory, coins and the day.
// Nothing here touches the screen; render.js and main.js read this state.
import { CROP_ORDER } from './crops.js';

export const BED_ROWS = 3;
export const BED_COLS = 4;
export const BED_COUNT = BED_ROWS * BED_COLS;
export const STARTING_COINS = 24;

export function emptyBed() {
  return { cropId: null, wateredDays: 0, wateredToday: false, justPlanted: false, stage: 0 };
}

export function createGameState() {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) beds.push(emptyBed());
  return {
    day: 1,
    year: 1,
    weather: 'sunny',
    coins: STARTING_COINS,
    coinsEarned: 0,
    harvests: 0,
    seeds: { lettuce: 3, sunberry: 3, pepper: 1, moonmelon: 0 },
    produce: { lettuce: 0, sunberry: 0, pepper: 0, moonmelon: 0 },
    beds,
    tool: 'can',
    selectedSeed: 'sunberry',
    focusedBed: 0,
    log: ['Welcome to Meadowbrook Garden! Plant a seed, water it, and harvest when it is ready.'],
  };
}

export function totalSeeds(state) {
  return CROP_ORDER.reduce((sum, id) => sum + state.seeds[id], 0);
}

export function totalProduce(state) {
  return CROP_ORDER.reduce((sum, id) => sum + state.produce[id], 0);
}

export function plantedBedCount(state) {
  return state.beds.filter((bed) => bed.cropId !== null).length;
}

export function matureBedCount(state) {
  return state.beds.filter((bed) => bed.cropId !== null && bed.stage === 3).length;
}
