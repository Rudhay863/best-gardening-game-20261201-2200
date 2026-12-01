// Bootstrap and DOM panels: top stats, tool in hand, inventory table, season
// calendar, seed shop, and the day log. The garden itself is drawn on canvas.
import { CROPS, CROP_ORDER, STAGE_NAMES } from './crops.js';
import { SEASONS, DAYS_PER_SEASON, seasonOfDay, dayInSeason, WEATHER_LABELS } from './seasons.js';
import { createGameState, emptyBed } from './state.js';
import { endDay } from './garden.js';
import { buySeed, sellAllProduce, shopRows } from './shop.js';
import { renderGarden, bedRect } from './render.js';
import { wireInput } from './input.js';
import { applyShotPreset } from './shots.js';

const $ = (id) => document.getElementById(id);

const TOOL_INFO = {
  can: {
    name: 'Watering can',
    desc: 'Click a bed to water it. Watered crops grow overnight.',
    icon: '<svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true"><rect x="10" y="18" width="24" height="18" rx="4" fill="#4f8fb8" stroke="#2f5f7d" stroke-width="2"/><path d="M34 24 L44 30" stroke="#2f5f7d" stroke-width="3" fill="none"/><circle cx="45" cy="31" r="2.5" fill="#7fb3d5"/><path d="M10 27 a8 8 0 0 1 0 -12" stroke="#2f5f7d" stroke-width="3" fill="none"/><circle cx="45" cy="38" r="2" fill="#7fb3d5"/><circle cx="41" cy="41" r="2" fill="#7fb3d5"/></svg>',
  },
  plant: {
    name: 'Seeds',
    desc: 'Click an empty bed to plant the chosen seed.',
    icon: '<svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 40 L24 22" stroke="#33571f" stroke-width="3"/><ellipse cx="17" cy="22" rx="8" ry="5" fill="#4d7c3a" transform="rotate(-30 17 22)"/><ellipse cx="31" cy="18" rx="8" ry="5" fill="#7fb069" transform="rotate(25 31 18)"/><circle cx="24" cy="12" r="3" fill="#e9b949"/></svg>',
  },
  harvest: {
    name: 'Harvest basket',
    desc: 'Click a ripe crop to pick it into your inventory.',
    icon: '<svg width="40" height="40" viewBox="0 0 48 48" aria-hidden="true"><path d="M12 20 h24 l-3 16 a4 4 0 0 1 -4 3 h-10 a4 4 0 0 1 -4 -3 z" fill="#c96f3f" stroke="#a44f24" stroke-width="2"/><path d="M16 20 a8 8 0 0 1 16 0" stroke="#a44f24" stroke-width="2.5" fill="none"/><circle cx="20" cy="14" r="3" fill="#d94f3d"/><circle cx="28" cy="12" r="3" fill="#e9b949"/></svg>',
  },
};

const state = createGameState();
const canvas = $('garden');
let pointer = { x: 0, y: 0, bed: -1 };

function renderAll() {
  const season = seasonOfDay(state.day);
  $('stat-day').textContent = String(state.day);
  $('stat-season').textContent = season.name;
  $('stat-weather').textContent = WEATHER_LABELS[state.weather];
  $('stat-coins').textContent = String(state.coins);
  $('stat-harvests').textContent = String(state.harvests);
  $('daylog').textContent = state.log[state.log.length - 1];

  // How many planted beds are watered tonight, at a glance.
  const planted = state.beds.filter((bed) => bed.cropId !== null);
  const watered = planted.filter((bed) => bed.wateredToday).length;
  const rainy = state.weather === 'rainy';
  $('watered-count').textContent = rainy
    ? `Rain is falling — all ${planted.length} planted bed${planted.length === 1 ? '' : 's'} water for free tonight.`
    : `${watered} of ${planted.length} planted bed${planted.length === 1 ? '' : 's'} watered — water the rest before ending the day.`;

  const tool = TOOL_INFO[state.tool];
  $('hand-icon').innerHTML = tool.icon;
  $('hand-name').textContent = tool.name;
  $('hand-desc').textContent = tool.desc;
  document.querySelectorAll('#toolbelt .tool').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.tool === state.tool));
  });

  const picker = $('seed-picker');
  picker.innerHTML = '';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const button = document.createElement('button');
    button.className = 'seed-pick';
    button.setAttribute('aria-pressed', String(state.selectedSeed === id && state.tool === 'plant'));
    button.disabled = state.seeds[id] <= 0;
    button.innerHTML = `<span class="dot" style="background:${crop.fruit}"></span> ${crop.name} × ${state.seeds[id]}`;
    button.addEventListener('click', () => {
      state.selectedSeed = id;
      state.tool = 'plant';
      announce(`Picked ${crop.name} seeds — click an empty bed to plant.`);
    });
    picker.appendChild(button);
  }

  const tbody = document.querySelector('#inventory tbody');
  tbody.innerHTML = '';
  for (const id of CROP_ORDER) {
    const crop = CROPS[id];
    const row = document.createElement('tr');
    if (state.produce[id] > 0) row.className = 'ready';
    row.innerHTML = `<td><span class="dot" style="background:${crop.fruit}"></span> ${crop.name}</td>` +
      `<td class="num">${state.seeds[id]}</td><td class="num">${state.produce[id]}</td>` +
      `<td class="num">${crop.sellPrice} coins</td>`;
    tbody.appendChild(row);
  }

  const calendar = $('calendar');
  calendar.innerHTML = '';
  const yearDay = (state.day - 1) % (DAYS_PER_SEASON * SEASONS.length);
  SEASONS.forEach((seasonItem, seasonIndex) => {
    const head = document.createElement('div');
    head.className = 'cal-season';
    head.textContent = seasonItem.name;
    calendar.appendChild(head);
    for (let d = 1; d <= DAYS_PER_SEASON; d++) {
      const cell = document.createElement('div');
      const absolute = seasonIndex * DAYS_PER_SEASON + (d - 1);
      cell.className = `cal-day ${seasonItem.id}`;
      if (absolute === yearDay) cell.classList.add('today');
      if (absolute < yearDay) cell.classList.add('past');
      cell.textContent = String(d);
      cell.title = `${seasonItem.name} day ${d}`;
      calendar.appendChild(cell);
    }
  });
  $('season-note').textContent = `${season.name}, day ${dayInSeason(state.day)} of ${DAYS_PER_SEASON}. ${season.note}`;

  const shop = $('shop');
  shop.innerHTML = '';
  for (const row of shopRows(state)) {
    const div = document.createElement('div');
    div.className = 'shop-row';
    div.innerHTML = `<span><span class="dot" style="background:${CROPS[row.id].fruit}"></span> ${row.name} — ${row.price} coins</span>`;
    const button = document.createElement('button');
    button.textContent = 'Buy 1';
    button.disabled = !row.affordable;
    button.title = row.blurb;
    button.addEventListener('click', () => announce(buySeed(state, row.id).message));
    div.appendChild(button);
    shop.appendChild(div);
  }

  renderGarden(canvas, state, pointer);
}

function announce(message) {
  state.log.push(message);
  renderAll();
}

function maybeShowYearEnd() {
  if (state.day <= 28) return;
  $('year-end-title').textContent = `Year ${state.year} complete!`;
  $('year-end-stats').textContent =
    `${state.harvests} harvests · ${state.coinsEarned} coins earned · ${state.coins} coins in hand.`;
  $('year-end').hidden = false;
}

function startNewYear() {
  state.year += 1;
  state.day = 1;
  state.weather = 'sunny';
  state.beds = state.beds.map(() => emptyBed());
  state.log = [`Year ${state.year} begins — Spring again. Fresh beds, same coins, bigger plans.`];
  $('year-end').hidden = true;
  renderAll();
}

$('sell-all').addEventListener('click', () => announce(sellAllProduce(state).message));
$('end-day').addEventListener('click', () => { announce(endDay(state)); maybeShowYearEnd(); });
$('new-year').addEventListener('click', startNewYear);
document.querySelectorAll('#toolbelt .tool').forEach((button) => {
  button.addEventListener('click', () => {
    state.tool = button.dataset.tool;
    announce(`${TOOL_INFO[state.tool].name} in hand. ${TOOL_INFO[state.tool].desc}`);
  });
});

function showBedTip(pointer) {
  const tip = $('bed-tip');
  if (pointer.bed < 0) {
    tip.hidden = true;
    return;
  }
  const bed = state.beds[pointer.bed];
  const rect = bedRect(pointer.bed);
  const scale = canvas.getBoundingClientRect().width / canvas.width;
  tip.style.left = `${rect.x * scale + 8}px`;
  tip.style.top = `${rect.y * scale + canvas.offsetTop + 8}px`;
  if (bed.cropId === null) {
    tip.innerHTML = `<strong>Bed ${pointer.bed + 1} — empty</strong><br>Plant a seed here, then water it.`;
  } else {
    const crop = CROPS[bed.cropId];
    const season = seasonOfDay(state.day);
    const boost = crop.favouriteSeason === season.id ? 'grows twice as fast here' : 'grows at normal speed';
    const progress = bed.stage === 3
      ? 'Ripe — harvest it with the basket.'
      : `${bed.wateredDays} of ${crop.daysToMature} watered days · ${boost}.`;
    tip.innerHTML = `<strong>Bed ${pointer.bed + 1} — ${crop.name}</strong><br>${STAGE_NAMES[bed.stage]} · ${bed.wateredToday ? 'watered today' : 'thirsty'}<br>${progress}`;
  }
  tip.hidden = false;
}

wireInput(canvas, state, {
  onPointer(next) {
    pointer = next;
    showBedTip(pointer);
    renderGarden(canvas, state, pointer);
  },
  onAction(message) {
    announce(message);
  },
  onSell() {
    announce(sellAllProduce(state).message);
  },
  onEndDay() {
    announce(endDay(state));
    maybeShowYearEnd();
  },
});

applyShotPreset(state);
if (state.day > 28) maybeShowYearEnd();
renderAll();
