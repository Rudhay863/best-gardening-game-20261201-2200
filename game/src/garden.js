// Garden actions and the day engine: planting, watering, harvesting, and what
// happens overnight when the day ends.
import { CROPS, isMature, stageForProgress } from './crops.js';
import { rollWeather, seasonOfDay } from './seasons.js';

export function plantSeed(state, bedIndex, cropId) {
  const bed = state.beds[bedIndex];
  const crop = CROPS[cropId];
  if (!bed || bed.cropId !== null) return { ok: false, message: 'That bed is already planted.' };
  if (state.seeds[cropId] <= 0) return { ok: false, message: `No ${crop.name} seeds left — buy more at the seed shop.` };
  state.seeds[cropId] -= 1;
  bed.cropId = cropId;
  bed.wateredDays = 0;
  bed.wateredToday = false;
  bed.justPlanted = true;
  bed.stage = 0;
  return { ok: true, message: `Planted ${crop.name}. Water it so it grows overnight.` };
}

export function waterBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.cropId === null) return { ok: false, message: 'Nothing planted in that bed to water.' };
  if (bed.wateredToday) return { ok: false, message: 'Already watered today.' };
  if (bed.stage === 3) return { ok: false, message: 'Already ripe — harvest it instead.' };
  bed.wateredToday = true;
  return { ok: true, message: `Watered the ${CROPS[bed.cropId].name}. It will grow overnight.` };
}

export function harvestBed(state, bedIndex) {
  const bed = state.beds[bedIndex];
  if (!bed || bed.cropId === null) return { ok: false, message: 'Nothing to harvest in that bed.' };
  if (bed.stage !== 3) {
    return { ok: false, message: `${CROPS[bed.cropId].name} is not ripe yet — keep watering it.` };
  }
  const crop = CROPS[bed.cropId];
  state.produce[bed.cropId] += 1;
  state.harvests += 1;
  state.beds[bedIndex] = { cropId: null, wateredDays: 0, wateredToday: false, justPlanted: false, stage: 0 };
  return { ok: true, message: `Harvested a ${crop.name}! It is in your inventory — sell it for ${crop.sellPrice} coins.` };
}

// End the day: watered crops grow, rain waters everything, the season may turn.
export function endDay(state, random = Math.random) {
  const season = seasonOfDay(state.day);
  let grew = 0;
  let ripened = 0;
  for (const bed of state.beds) {
    if (bed.cropId === null) continue;
    const crop = CROPS[bed.cropId];
    const wasMature = isMature(crop, bed.wateredDays);
    const gotWater = bed.wateredToday || state.weather === 'rainy';
    if (gotWater && !wasMature) {
      const boost = crop.favouriteSeason === season.id ? 2 : 1;
      bed.wateredDays += boost;
      grew += 1;
    }
    bed.stage = stageForProgress(crop, bed.wateredDays);
    bed.wateredToday = false;
    bed.justPlanted = false;
    if (!wasMature && isMature(crop, bed.wateredDays)) ripened += 1;
  }
  state.day += 1;
  state.weather = rollWeather(random);
  const nextSeason = seasonOfDay(state.day);
  const lines = [];
  if (state.weather === 'rainy') lines.push('Rain fell overnight — every bed is watered for free.');
  if (grew > 0) lines.push(`${grew} crop${grew > 1 ? 's' : ''} grew overnight.`);
  if (ripened > 0) lines.push(`${ripened} crop${ripened > 1 ? 's are' : ' is'} ripe and ready to harvest!`);
  if (nextSeason.id !== season.id) lines.push(`The season turns: welcome to ${nextSeason.name}. ${nextSeason.note}`);
  if (lines.length === 0) lines.push('A quiet night. Water your crops so they grow.');
  state.log = [`Day ${state.day} — ${nextSeason.name}. ${lines.join(' ')}`];
  return state.log[0];
}
