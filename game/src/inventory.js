// inventory.js — the inventory strip along the bottom of the screen:
// two (later three) carried objects, drawn large enough to read, with the
// selected one lifted and glowing. Click an object to pick it up for use.

import { ITEMS } from './state.js';
import { paintOilCan, paintBrassKey, paintSpareWick, FLOOR_Y, VIEW_W } from './scene.js';

export const STRIP = { x: 0, y: FLOOR_Y, w: VIEW_W, h: 76 };
const SLOT = 54;
const SLOT_GAP = 12;
const SLOT_X0 = 104;

/** The on-screen rectangle of an inventory slot, by index. */
export function slotRect(index) {
  return { x: SLOT_X0 + index * (SLOT + SLOT_GAP), y: STRIP.y + 6, w: SLOT, h: SLOT };
}

/** Which slot (index) sits under a point, or -1. */
export function slotAt(state, x, y) {
  for (let i = 0; i < state.inventory.length; i++) {
    const r = slotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

/** Draw one carried object inside its slot. */
function drawInventoryItem(ctx, itemId, cx, cy, selected) {
  if (itemId === 'oil-can') paintOilCan(ctx, cx, cy, selected ? 1.15 : 1);
  else if (itemId === 'brass-key') paintBrassKey(ctx, cx, cy, selected ? 1.15 : 1, -0.5);
  else if (itemId === 'spare-wick') paintSpareWick(ctx, cx, cy, selected ? 1.15 : 1);
}

/** Paint the whole strip: slots, objects, names, and the objective line. */
export function drawInventoryStrip(ctx, state, hoveredSlot) {
  const { x, y, w, h } = STRIP;
  ctx.save();
  ctx.fillStyle = '#14162e';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(x, y, w, 2);

  ctx.fillStyle = '#8a8fa8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('CARRIED', 22, y + h / 2);

  state.inventory.forEach((itemId, i) => {
    const r = slotRect(i);
    const selected = state.selectedItem === itemId;
    const hovered = hoveredSlot === i;
    ctx.fillStyle = selected ? '#3a3f6e' : (hovered ? '#2a2f52' : '#23264a');
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? '#f2b25c' : '#4a4f78';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawInventoryItem(ctx, itemId, r.x + r.w / 2, r.y + r.h / 2 + 2, selected);
  });

  // Names of carried objects, under the slots, in small caps.
  ctx.fillStyle = '#c9cde0';
  ctx.font = '11px Georgia, serif';
  ctx.textBaseline = 'middle';
  state.inventory.forEach((itemId, i) => {
    const r = slotRect(i);
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[itemId].name, r.x + r.w / 2, r.y + r.h + 8);
  });

  // Objective, right-aligned: what the keeper still owes the night.
  ctx.textAlign = 'right';
  ctx.font = 'italic 17px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  const objective = state.lampLit
    ? 'The light is lit — the Meridian is safe.'
    : state.chestOpen
      ? 'Oil in, wick in — light the lamp.'
      : state.bram.gaveKey
        ? 'Open the chest. The wick is inside.'
        : state.inventory.includes('oil-can')
          ? 'Talk to Bram — he holds the chest key.'
          : 'The lamp is dark. Find oil for it.';
  ctx.fillText(objective, w - 24, y + 46);
  ctx.restore();
}
