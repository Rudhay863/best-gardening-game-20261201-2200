// Screenshot staging: ?shot=<name> sets the garden to a rich, readable state
// so each screenshot shows the game at its best. The game itself is unchanged;
// these presets only pre-fill a fresh state, the way a player could reach it.
import { CROPS } from './crops.js';

function setBed(state, index, cropId, stage, wateredDays, wateredToday) {
  const bed = state.beds[index];
  bed.cropId = cropId;
  bed.stage = stage;
  bed.wateredDays = wateredDays;
  bed.wateredToday = wateredToday;
  bed.justPlanted = false;
}

const PRESETS = {
  // Cover: every growth stage at once, the can in hand, a full inventory.
  cover(state) {
    state.day = 4;
    state.weather = 'sunny';
    state.coins = 37;
    state.coinsEarned = 21;
    state.harvests = 3;
    state.seeds = { lettuce: 4, sunberry: 2, pepper: 2, moonmelon: 1 };
    state.produce = { lettuce: 2, sunberry: 3, pepper: 0, moonmelon: 0 };
    setBed(state, 0, 'lettuce', 0, 0, false);
    setBed(state, 1, 'sunberry', 1, 1, true);
    setBed(state, 2, 'sunberry', 2, 1, true);
    setBed(state, 3, 'sunberry', 3, 2, false);
    setBed(state, 4, 'pepper', 1, 1, true);
    setBed(state, 5, 'pepper', 2, 2, true);
    setBed(state, 6, 'lettuce', 3, 1, false);
    setBed(state, 7, 'moonmelon', 1, 2, true);
    setBed(state, 8, 'moonmelon', 2, 4, true);
    setBed(state, 9, 'pepper', 3, 4, false);
    setBed(state, 10, 'lettuce', 1, 0, false);
    setBed(state, 11, 'sunberry', 2, 1, false);
    state.tool = 'can';
    state.selectedSeed = 'sunberry';
    state.focusedBed = 3;
    state.log = ['Day 4 — Spring. The Sunberries are ripe! Harvest them with the basket, then sell at the shop.'];
    return 'cover';
  },
  // Planting: fresh spring morning, seeds in hand, a few sprouts.
  planting(state) {
    state.day = 2;
    state.weather = 'sunny';
    state.coins = 18;
    state.seeds = { lettuce: 5, sunberry: 4, pepper: 2, moonmelon: 1 };
    setBed(state, 0, 'lettuce', 1, 0, true);
    setBed(state, 1, 'sunberry', 1, 1, true);
    setBed(state, 5, 'pepper', 0, 0, false);
    state.tool = 'plant';
    state.selectedSeed = 'pepper';
    state.focusedBed = 5;
    state.log = ['Day 2 — Spring. Plant Ember Peppers now: they love summer, but they take four watered days.'];
    return 'planting';
  },
  // Harvest: a full garden, most beds ripe, the basket in hand.
  harvest(state) {
    state.day = 9;
    state.weather = 'sunny';
    state.coins = 52;
    state.coinsEarned = 46;
    state.harvests = 7;
    state.seeds = { lettuce: 2, sunberry: 1, pepper: 1, moonmelon: 0 };
    state.produce = { lettuce: 3, sunberry: 2, pepper: 1, moonmelon: 1 };
    setBed(state, 0, 'sunberry', 3, 2, false);
    setBed(state, 1, 'sunberry', 3, 2, false);
    setBed(state, 2, 'lettuce', 3, 1, false);
    setBed(state, 3, 'lettuce', 3, 1, false);
    setBed(state, 4, 'pepper', 3, 4, false);
    setBed(state, 5, 'pepper', 2, 3, true);
    setBed(state, 6, 'moonmelon', 3, 6, false);
    setBed(state, 7, 'moonmelon', 2, 4, true);
    setBed(state, 8, 'sunberry', 2, 1, true);
    setBed(state, 9, 'lettuce', 1, 0, true);
    setBed(state, 10, 'pepper', 1, 1, true);
    setBed(state, 11, 'sunberry', 3, 2, false);
    state.tool = 'harvest';
    state.selectedSeed = 'sunberry';
    state.focusedBed = 0;
    state.log = ['Day 9 — Summer. A big harvest day: seven ripe crops are waiting in the beds.'];
    return 'harvest';
  },
  // Seasons: late autumn, the calendar near the turn, Moonmelons ripening.
  seasons(state) {
    state.day = 20;
    state.weather = 'rainy';
    state.coins = 64;
    state.coinsEarned = 58;
    state.harvests = 9;
    state.seeds = { lettuce: 3, sunberry: 0, pepper: 1, moonmelon: 2 };
    state.produce = { lettuce: 1, sunberry: 4, pepper: 2, moonmelon: 0 };
    setBed(state, 0, 'moonmelon', 3, 6, true);
    setBed(state, 1, 'moonmelon', 2, 4, true);
    setBed(state, 2, 'moonmelon', 1, 2, true);
    setBed(state, 3, 'lettuce', 3, 1, true);
    setBed(state, 4, 'pepper', 3, 4, true);
    setBed(state, 5, 'pepper', 2, 3, true);
    setBed(state, 6, 'sunberry', 2, 1, true);
    setBed(state, 7, 'lettuce', 1, 0, true);
    setBed(state, 8, 'moonmelon', 3, 6, true);
    setBed(state, 9, 'lettuce', 0, 0, false);
    setBed(state, 10, 'pepper', 1, 1, true);
    setBed(state, 11, 'sunberry', 1, 1, true);
    state.tool = 'can';
    state.selectedSeed = 'moonmelon';
    state.focusedBed = 0;
    state.log = ['Day 20 — Autumn. Rain waters every bed for free, and the Moonmelons are ripening fast.'];
    return 'seasons';
  },
};

export function applyShotPreset(state) {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot && PRESETS[shot]) return PRESETS[shot](state);
  return null;
}

export { CROPS };
