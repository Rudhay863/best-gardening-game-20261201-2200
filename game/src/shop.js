// Seed shop: buying seeds and selling the harvest for coins.
import { CROPS, CROP_ORDER } from './crops.js';

export function buySeed(state, cropId, count = 1) {
  const crop = CROPS[cropId];
  const price = crop.seedCost * count;
  if (state.coins < price) {
    return { ok: false, message: `Not enough coins for ${crop.name} seeds (${price} coins).` };
  }
  state.coins -= price;
  state.seeds[cropId] += count;
  return { ok: true, message: `Bought ${count} ${crop.name} seed${count > 1 ? 's' : ''} for ${price} coins.` };
}

export function sellAllProduce(state) {
  let earned = 0;
  let sold = 0;
  for (const id of CROP_ORDER) {
    earned += state.produce[id] * CROPS[id].sellPrice;
    sold += state.produce[id];
    state.produce[id] = 0;
  }
  if (sold === 0) return { ok: false, message: 'Nothing harvested to sell yet.' };
  state.coins += earned;
  state.coinsEarned += earned;
  return { ok: true, message: `Sold ${sold} harvested crop${sold > 1 ? 's' : ''} for ${earned} coins.` };
}

export function shopRows(state) {
  return CROP_ORDER.map((id) => {
    const crop = CROPS[id];
    return {
      id,
      name: crop.name,
      emoji: crop.emoji,
      price: crop.seedCost,
      affordable: state.coins >= crop.seedCost,
      blurb: crop.blurb,
    };
  });
}
