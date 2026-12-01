// Input: mouse clicks on the garden canvas and keyboard shortcuts.
// Every action goes through the garden engine, then asks the UI to re-render.
import { BED_COLS, BED_ROWS } from './state.js';
import { CROP_ORDER } from './crops.js';
import { bedAtPoint } from './render.js';
import { plantSeed, waterBed, harvestBed } from './garden.js';

export function applyToolToBed(state, bedIndex) {
  if (bedIndex < 0 || bedIndex >= state.beds.length) return 'Pick a bed first.';
  if (state.tool === 'can') return waterBed(state, bedIndex).message;
  if (state.tool === 'harvest') return harvestBed(state, bedIndex).message;
  return plantSeed(state, bedIndex, state.selectedSeed).message;
}

export function wireInput(canvas, state, hooks) {
  const pointer = { x: 0, y: 0, bed: -1 };

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(event);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.bed = bedAtPoint(point.x, point.y);
    hooks.onPointer(pointer);
  });

  canvas.addEventListener('mouseleave', () => {
    pointer.bed = -1;
    hooks.onPointer(pointer);
  });

  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(event);
    const bed = bedAtPoint(point.x, point.y);
    if (bed < 0) return;
    state.focusedBed = bed;
    const message = applyToolToBed(state, bed);
    hooks.onAction(message);
  });

  document.addEventListener('keydown', (event) => {
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '4') {
      const cropId = CROP_ORDER[Number(key) - 1];
      state.selectedSeed = cropId;
      state.tool = 'plant';
      hooks.onAction(`Picked ${cropId} seeds — click an empty bed to plant.`);
      return;
    }
    if (key === 'w') {
      state.tool = 'can';
      hooks.onAction('Watering can in hand. Click a bed to water it.');
      return;
    }
    if (key === 'p') {
      state.tool = 'plant';
      hooks.onAction('Seeds in hand. Click an empty bed to plant.');
      return;
    }
    if (key === 'h') {
      state.tool = 'harvest';
      hooks.onAction('Harvest basket in hand. Click a ripe crop to pick it.');
      return;
    }
    if (key === 's') {
      hooks.onSell();
      return;
    }
    if (key === ' ') {
      event.preventDefault();
      hooks.onEndDay();
      return;
    }
    if (key === 'arrowleft' || key === 'arrowright' || key === 'arrowup' || key === 'arrowdown') {
      event.preventDefault();
      const col = state.focusedBed % BED_COLS;
      const row = Math.floor(state.focusedBed / BED_COLS);
      let nextCol = col;
      let nextRow = row;
      if (key === 'arrowleft') nextCol = Math.max(0, col - 1);
      if (key === 'arrowright') nextCol = Math.min(BED_COLS - 1, col + 1);
      if (key === 'arrowup') nextRow = Math.max(0, row - 1);
      if (key === 'arrowdown') nextRow = Math.min(BED_ROWS - 1, row + 1);
      state.focusedBed = nextRow * BED_COLS + nextCol;
      hooks.onAction(`Bed ${state.focusedBed + 1} selected. Press Enter to use the tool in hand.`);
      return;
    }
    if (key === 'enter' && document.activeElement === canvas) {
      const message = applyToolToBed(state, state.focusedBed);
      hooks.onAction(message);
    }
  });

  return pointer;
}
