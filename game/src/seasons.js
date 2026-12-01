// Seasons and weather for Meadowbrook Garden.
// A year is four seasons of seven days each. Crops planted in their favourite
// season grow twice as fast when watered, so the calendar is a real choice.
export const SEASONS = [
  { id: 'spring', name: 'Spring', days: 7, colour: '#7fb069', note: 'Sunberries grow twice as fast in spring.' },
  { id: 'summer', name: 'Summer', days: 7, colour: '#e9b949', note: 'Ember Peppers grow twice as fast in summer.' },
  { id: 'autumn', name: 'Autumn', days: 7, colour: '#c96f3f', note: 'Moonmelons grow twice as fast in autumn.' },
  { id: 'winter', name: 'Winter', days: 7, colour: '#4f8fb8', note: 'Winter is slow: nothing grows twice as fast, but rain is common.' },
];

export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = SEASONS.length;

export function seasonOfDay(dayNumber) {
  const index = Math.floor((dayNumber - 1) / DAYS_PER_SEASON) % SEASON_COUNT;
  return SEASONS[index];
}

export function dayInSeason(dayNumber) {
  return ((dayNumber - 1) % DAYS_PER_SEASON) + 1;
}

// Weather roll for the coming day. Rain waters every bed for free.
export function rollWeather(random) {
  const r = random();
  if (r < 0.28) return 'rainy';
  if (r < 0.38) return 'cloudy';
  return 'sunny';
}

export const WEATHER_LABELS = { sunny: 'Sunny', rainy: 'Rainy', cloudy: 'Cloudy' };
