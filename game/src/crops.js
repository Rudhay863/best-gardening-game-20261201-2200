// Crop catalogue for Meadowbrook Garden: every crop is original to this game,
// with its own growth time, price, sell value and favourite season.
export const CROPS = {
  lettuce: {
    id: 'lettuce',
    name: 'Dew Lettuce',
    emoji: '🥬',
    seedCost: 2,
    sellPrice: 5,
    daysToMature: 1,
    favouriteSeason: null,
    blurb: 'Grows in a single day, any season.',
    leaf: '#7fb069',
    fruit: '#a8d08d',
  },
  sunberry: {
    id: 'sunberry',
    name: 'Sunberry',
    emoji: '🍓',
    seedCost: 3,
    sellPrice: 8,
    daysToMature: 2,
    favouriteSeason: 'spring',
    blurb: 'Sweet red berries; loves spring sun.',
    leaf: '#4d7c3a',
    fruit: '#d94f3d',
  },
  pepper: {
    id: 'pepper',
    name: 'Ember Pepper',
    emoji: '🌶️',
    seedCost: 6,
    sellPrice: 18,
    daysToMature: 4,
    favouriteSeason: 'summer',
    blurb: 'Slow and fiery; thrives in summer heat.',
    leaf: '#33571f',
    fruit: '#e07830',
  },
  moonmelon: {
    id: 'moonmelon',
    name: 'Moonmelon',
    emoji: '🍈',
    seedCost: 10,
    sellPrice: 32,
    daysToMature: 6,
    favouriteSeason: 'autumn',
    blurb: 'A pale giant; ripens best in autumn.',
    leaf: '#5d8a4a',
    fruit: '#cfe3a8',
  },
};

export const CROP_ORDER = ['lettuce', 'sunberry', 'pepper', 'moonmelon'];

// Growth stages a crop passes through. Stage 3 is mature and ready to harvest.
export const STAGES = ['seed', 'sprout', 'growing', 'mature'];
export const STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Ready to harvest'];

export function stageForProgress(crop, wateredDays) {
  const ratio = wateredDays / crop.daysToMature;
  if (ratio <= 0) return 0;
  if (ratio < 0.5) return 1;
  if (ratio < 1) return 2;
  return 3;
}

export function isMature(crop, wateredDays) {
  return wateredDays >= crop.daysToMature;
}
