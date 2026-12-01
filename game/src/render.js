// Canvas rendering for the garden: beds, soil, crops at every growth stage,
// the watering can in hand, and hover/focus highlights. All art is drawn
// with canvas primitives — no image files, no network.
import { CROPS, STAGE_NAMES } from './crops.js';
import { BED_COLS, BED_ROWS } from './state.js';

const BED_W = 170;
const BED_H = 148;
const GAP_X = 14;
const GAP_Y = 16;
const ORIGIN_X = 22;
const ORIGIN_Y = 24;

export function bedRect(index) {
  const col = index % BED_COLS;
  const row = Math.floor(index / BED_COLS);
  return {
    x: ORIGIN_X + col * (BED_W + GAP_X),
    y: ORIGIN_Y + row * (BED_H + GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export function bedAtPoint(x, y) {
  for (let i = 0; i < BED_COLS * BED_ROWS; i++) {
    const r = bedRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

// Tiny deterministic hash so grass tufts and pebbles sit in the same place
// every frame and every screenshot.
function hash2(a, b) {
  let h = (a * 374761393 + b * 668265263) ^ 0x5bf03635;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawGrass(ctx, width, height) {
  ctx.fillStyle = '#cfe0a8';
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < 260; i++) {
    const x = hash2(i, 7) * width;
    const y = hash2(i, 13) * height;
    ctx.strokeStyle = hash2(i, 3) > 0.5 ? '#b7d18d' : '#a5c47e';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 3, y - 6);
    ctx.stroke();
  }
}

function drawSoil(ctx, rect, watered) {
  ctx.fillStyle = watered ? '#5d3d24' : '#7a5636';
  roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#4e3421';
  ctx.lineWidth = 2;
  ctx.stroke();
  // A light top edge so the bed reads as a raised mound, plus pebbles.
  ctx.fillStyle = watered ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.10)';
  roundRect(ctx, rect.x + 3, rect.y + 3, rect.w - 6, 12, 8);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let p = 0; p < 3; p++) {
    const px = rect.x + 18 + hash2(rect.x, p * 31 + 5) * (rect.w - 36);
    const py = rect.y + rect.h - 24 - hash2(rect.y, p * 17 + 3) * 8;
    ctx.beginPath();
    ctx.arc(px, py, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Furrows.
  ctx.strokeStyle = watered ? '#4a2f1c' : '#6b4a2f';
  ctx.lineWidth = 3;
  for (let f = 1; f <= 3; f++) {
    const y = rect.y + (rect.h / 4) * f;
    ctx.beginPath();
    ctx.moveTo(rect.x + 10, y);
    ctx.lineTo(rect.x + rect.w - 10, y);
    ctx.stroke();
  }
  if (watered) {
    // Droplets sit top-right, clear of the stage label at the bottom.
    ctx.fillStyle = '#7fb3d5';
    for (let d = 0; d < 4; d++) {
      const x = rect.x + rect.w - 22 - d * 17;
      const y = rect.y + 32;
      ctx.beginPath();
      ctx.ellipse(x, y, 4, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawLeaf(ctx, x, y, size, angle, colour) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = colour;
  ctx.beginPath();
  ctx.ellipse(0, -size / 2, size / 3, size / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlant(ctx, cx, baseY, crop, stage) {
  if (stage === 0) {
    // Seeds: three small dots in the soil.
    ctx.fillStyle = '#f3e3c0';
    for (const dx of [-26, 0, 26]) {
      ctx.beginPath();
      ctx.arc(cx + dx, baseY - 8, 4, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }
  if (stage === 1) {
    // Sprout: two small leaves.
    ctx.strokeStyle = crop.leaf;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 18);
    ctx.stroke();
    drawLeaf(ctx, cx - 4, baseY - 16, 14, -0.7, crop.leaf);
    drawLeaf(ctx, cx + 4, baseY - 16, 14, 0.7, crop.leaf);
    return;
  }
  // Stem for growing and mature plants.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, baseY);
  ctx.quadraticCurveTo(cx - 6, baseY - 30, cx, baseY - 52);
  ctx.stroke();
  drawLeaf(ctx, cx - 12, baseY - 26, 24, -0.8, crop.leaf);
  drawLeaf(ctx, cx + 12, baseY - 34, 24, 0.8, crop.leaf);
  drawLeaf(ctx, cx - 6, baseY - 46, 20, -0.5, crop.leaf);
  if (stage === 2) {
    // Growing: a bud at the top.
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(cx, baseY - 56, 6, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Mature: fruit the crop is known for, plus a golden glow.
  ctx.fillStyle = 'rgba(233, 185, 73, 0.35)';
  ctx.beginPath();
  ctx.arc(cx, baseY - 44, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = crop.fruit;
  for (const [dx, dy, r] of [[-16, -52, 10], [10, -60, 11], [2, -40, 9]]) {
    ctx.beginPath();
    ctx.arc(cx + dx, baseY + dy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(cx + dx - 3, baseY + dy - 3, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
  }
}

function drawBedLabel(ctx, rect, bed, index) {
  ctx.font = '600 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  if (bed.cropId === null) {
    ctx.fillStyle = 'rgba(255, 253, 244, 0.85)';
    ctx.fillText(`Bed ${index + 1} — empty`, rect.x + 10, rect.y + 18);
    return;
  }
  const crop = CROPS[bed.cropId];
  ctx.fillStyle = '#fffdf4';
  ctx.fillText(`${crop.emoji} ${crop.name}`, rect.x + 10, rect.y + 18);
  ctx.fillStyle = bed.stage === 3 ? '#ffe9a8' : 'rgba(255, 253, 244, 0.8)';
  ctx.font = '700 12px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(
    bed.stage === 3 ? 'READY — harvest!' : STAGE_NAMES[bed.stage] + (bed.wateredToday ? ' · watered' : ''),
    rect.x + 10,
    rect.y + rect.h - 10,
  );
}

export function drawWateringCan(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Body.
  ctx.fillStyle = '#4f8fb8';
  roundRect(ctx, -26, -18, 52, 36, 8);
  ctx.fill();
  ctx.strokeStyle = '#2f5f7d';
  ctx.lineWidth = 2;
  ctx.stroke();
  // Spout.
  ctx.strokeStyle = '#2f5f7d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(24, -6);
  ctx.lineTo(44, 6);
  ctx.stroke();
  ctx.fillStyle = '#7fb3d5';
  ctx.beginPath();
  ctx.arc(46, 8, 5, 0, Math.PI * 2);
  ctx.fill();
  // Handle.
  ctx.strokeStyle = '#2f5f7d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-26, 0, 12, Math.PI / 2, (Math.PI * 3) / 2);
  ctx.stroke();
  // Water drops from the spout.
  ctx.fillStyle = '#7fb3d5';
  for (const [dx, dy] of [[50, 18], [56, 28], [44, 30]]) {
    ctx.beginPath();
    ctx.ellipse(dx, dy, 3, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function renderGarden(canvas, state, pointer) {
  const ctx = canvas.getContext('2d');
  const width = canvas.width;
  const height = canvas.height;
  drawGrass(ctx, width, height);

  state.beds.forEach((bed, index) => {
    const rect = bedRect(index);
    drawSoil(ctx, rect, bed.wateredToday);
    if (bed.cropId !== null) {
      drawPlant(ctx, rect.x + rect.w / 2, rect.y + rect.h - 34, CROPS[bed.cropId], bed.stage);
    }
    if (bed.stage === 3) {
      ctx.strokeStyle = '#e9b949';
      ctx.lineWidth = 3;
      roundRect(ctx, rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4, 10);
      ctx.stroke();
    }
    if (index === state.focusedBed) {
      ctx.strokeStyle = '#c96f3f';
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 5]);
      roundRect(ctx, rect.x - 3, rect.y - 3, rect.w + 6, rect.h + 6, 12);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    if (pointer && pointer.bed === index) {
      ctx.fillStyle = 'rgba(255, 253, 244, 0.18)';
      roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 12);
      ctx.fill();
    }
    drawBedLabel(ctx, rect, bed, index);
  });

  // The watering can in hand follows the pointer over the garden. When the
  // pointer is elsewhere the can lives in the "In hand" panel instead, so it
  // never covers a bed's label.
  if (state.tool === 'can' && pointer && pointer.bed >= 0) {
    drawWateringCan(ctx, pointer.x, pointer.y - 8, 0.9);
  }
}
