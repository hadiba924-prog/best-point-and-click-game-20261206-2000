// render.js — one frame of Gull Rock, back to front: sky, sea, cliff,
// lighthouse, porch, chest, Bram, gull, then the UI on top. Hotspot markers
// are drawn last so they stay readable even over the dialogue box.

import {
  VIEW_W, VIEW_H, paintDuskSky, paintSea, paintCliff, paintLighthouse,
  paintPorch, paintWorkbench, paintSeaChest,
} from './scene.js';
import { drawCaptainBram, drawGull, drawDistantShip } from './characters.js';
import { drawHotspotMarkers } from './hotspots.js';
import { drawDialogueBox } from './dialogue.js';
import { drawInventoryStrip } from './inventory.js';
import { drawTitleBar, drawToast, drawEndingScreen } from './ui.js';

/** Paint a complete frame. hover carries { hotspot, slot, x, y } for the cursor. */
export function drawFrame(ctx, state, t, hover) {
  ctx.clearRect(0, 0, VIEW_W, VIEW_H);
  paintDuskSky(ctx, t);
  paintSea(ctx, t);
  drawDistantShip(ctx, t, state.lampLit);
  paintCliff(ctx);
  paintLighthouse(ctx, t, state.lampLit);
  paintPorch(ctx);
  paintWorkbench(ctx, state.workbenchTaken);
  paintSeaChest(ctx, state.chestOpen);
  drawGull(ctx, t);
  drawCaptainBram(ctx, t, Boolean(state.dialogue && state.dialogue.speaker === 'Captain Bram'));

  drawTitleBar(ctx, state);
  if (state.dialogue) drawDialogueBox(ctx, state.dialogue);
  drawInventoryStrip(ctx, state, hover ? hover.slot : -1);
  drawToast(ctx, state, t);
  if (!state.ending) drawHotspotMarkers(ctx, t, hover ? hover.hotspotId : null, state.lampLit);
  if (hover && hover.hint) drawHoverHint(ctx, hover);
  drawEndingScreen(ctx, state, t);
}

/** A small label that follows the cursor, saying what a click would do. */
function drawHoverHint(ctx, hover) {
  if (hover.x == null) return;
  ctx.save();
  ctx.font = 'italic 15px Georgia, serif';
  const w = ctx.measureText(hover.hint).width + 20;
  const x = Math.max(8, Math.min(1280 - w - 8, hover.x + 18));
  const y = Math.max(70, hover.y - 34);
  ctx.fillStyle = 'rgba(20, 22, 46, 0.9)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 26, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 178, 92, 0.8)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(hover.hint, x + w / 2, y + 14);
  ctx.restore();
}
