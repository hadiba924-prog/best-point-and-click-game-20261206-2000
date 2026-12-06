// ui.js — the chrome around the scene: title, toast narration, the mute and
// restart buttons, and the ending screen when the lamp is lit.

import { VIEW_W, VIEW_H } from './scene.js';

export const MUTE_BUTTON = { x: 1188, y: 14, w: 76, h: 34 };
export const RESTART_BUTTON = { x: 1096, y: 14, w: 76, h: 34 };
export const ENDING_BUTTON = { x: 540, y: 560, w: 200, h: 54 };

/** Title, top left, and the two small buttons, top right. */
export function drawTitleBar(ctx, state) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('THE LAST LIGHT OF GULL ROCK', 24, 40);
  ctx.fillStyle = '#c9cde0';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('a point-and-click tale — light the lamp before midnight', 24, 62);

  for (const [btn, label] of [[RESTART_BUTTON, 'Restart'], [MUTE_BUTTON, state.muted ? 'Unmute' : 'Mute']]) {
    ctx.fillStyle = 'rgba(20, 22, 46, 0.8)';
    ctx.beginPath();
    ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 6);
    ctx.fill();
    ctx.strokeStyle = '#c9973f';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  }
  ctx.restore();
}

/** One-line narration floating above the inventory strip; fades with age. */
export function drawToast(ctx, state, t) {
  if (!state.toast) return;
  const age = t - state.toast.at;
  if (age > 5200) { state.toast = null; return; }
  const alpha = age < 400 ? age / 400 : (age > 4400 ? (5200 - age) / 800 : 1);
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  ctx.font = 'italic 18px Georgia, serif';
  const w = ctx.measureText(state.toast.text).width + 36;
  const x = (VIEW_W - w) / 2;
  const y = 688;
  ctx.fillStyle = 'rgba(20, 22, 46, 0.9)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, 32, 8);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 178, 92, 0.7)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#f5efdd';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(state.toast.text, VIEW_W / 2, y + 17);
  ctx.restore();
}

/** The ending screen: the beam, the ship safe, the keeper's triumph. */
export function drawEndingScreen(ctx, state, t) {
  if (!state.ending) return;
  const age = t - (state.endingAt ?? t);
  const alpha = Math.min(1, age / 900);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = 'rgba(10, 12, 28, 0.72)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 52px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT', VIEW_W / 2, 300);
  ctx.fillStyle = '#f5efdd';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('The beam sweeps the dark. Far out on the water,', VIEW_W / 2, 360);
  ctx.fillText('the Meridian turns for home — and Gull Rock keeps its watch.', VIEW_W / 2, 392);
  ctx.fillStyle = '#c9cde0';
  ctx.font = '18px Georgia, serif';
  ctx.fillText(`Finished in ${state.clicks} clicks. Captain Bram will tell this one for years.`, VIEW_W / 2, 450);

  const pulse = 0.85 + 0.15 * Math.sin(t / 400);
  ctx.globalAlpha = alpha * pulse;
  ctx.fillStyle = '#3a3f6e';
  ctx.beginPath();
  ctx.roundRect(ENDING_BUTTON.x, ENDING_BUTTON.y, ENDING_BUTTON.w, ENDING_BUTTON.h, 10);
  ctx.fill();
  ctx.strokeStyle = '#f2b25c';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('Play again', VIEW_W / 2, ENDING_BUTTON.y + ENDING_BUTTON.h / 2 + 1);
  ctx.restore();
}

/** True when a point falls inside a rectangle. */
export function insideRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
