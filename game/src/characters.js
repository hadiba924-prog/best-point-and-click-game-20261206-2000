// characters.js — the people (and one bird) of Gull Rock, drawn as silhouettes
// that read at a glance: Bram's yellow sou'wester, white beard and navy coat.

export const BRAM = { x: 560, y: 408, w: 120, h: 312 };

/**
 * Captain Bram, the old sailor who rowed ashore to warn the keeper.
 * He stands on the porch, pipe in hand, watching the dark lamp.
 * talking bobs his head and beard a little, so a dialogue feels alive.
 */
export function drawCaptainBram(ctx, t, talking) {
  const bob = talking ? Math.sin(t / 160) * 2 : Math.sin(t / 1400) * 1.5;
  const x = BRAM.x;
  const y = BRAM.y + bob * 0.3;

  // Long navy coat, flaring at the hem.
  ctx.fillStyle = '#232c52';
  ctx.beginPath();
  ctx.moveTo(x + 28, y + 78);
  ctx.lineTo(x + 92, y + 78);
  ctx.lineTo(x + 104, y + 300);
  ctx.lineTo(x + 16, y + 300);
  ctx.closePath();
  ctx.fill();
  // Coat shadow side.
  ctx.fillStyle = '#1a2140';
  ctx.beginPath();
  ctx.moveTo(x + 66, y + 78);
  ctx.lineTo(x + 92, y + 78);
  ctx.lineTo(x + 104, y + 300);
  ctx.lineTo(x + 66, y + 300);
  ctx.closePath();
  ctx.fill();
  // Brass buttons down the front.
  ctx.fillStyle = '#e8c25e';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(x + 60, y + 110 + i * 34, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Belt.
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x + 22, y + 196, 76, 12);
  ctx.fillStyle = '#e8c25e';
  ctx.fillRect(x + 52, y + 196, 16, 12);

  // Arms: one hangs, one holds his pipe toward the lamp.
  ctx.strokeStyle = '#232c52';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 96);
  ctx.lineTo(x + 14, y + 190);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 90, y + 96);
  ctx.lineTo(x + 108, y + 150);
  ctx.stroke();
  // Hand and pipe.
  ctx.fillStyle = '#d9a583';
  ctx.beginPath();
  ctx.arc(x + 108, y + 152, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + 108, y + 152);
  ctx.lineTo(x + 128, y + 138);
  ctx.stroke();
  ctx.fillStyle = '#3a2a1a';
  ctx.beginPath();
  ctx.arc(x + 130, y + 136, 6, 0, Math.PI * 2);
  ctx.fill();

  // Head: weathered skin, white beard, bushy brows.
  ctx.fillStyle = '#d9a583';
  ctx.beginPath();
  ctx.arc(x + 60, y + 48, 26, 0, Math.PI * 2);
  ctx.fill();
  // Beard, full and white, down to his chest.
  ctx.fillStyle = '#f2ede2';
  ctx.beginPath();
  ctx.moveTo(x + 38, y + 52);
  ctx.quadraticCurveTo(x + 36, y + 92, x + 52, y + 104);
  ctx.quadraticCurveTo(x + 60, y + 112, x + 68, y + 104);
  ctx.quadraticCurveTo(x + 84, y + 92, x + 82, y + 52);
  ctx.quadraticCurveTo(x + 70, y + 66, x + 60, y + 66);
  ctx.quadraticCurveTo(x + 50, y + 66, x + 38, y + 52);
  ctx.closePath();
  ctx.fill();
  // Moustache.
  ctx.fillStyle = '#f2ede2';
  ctx.beginPath();
  ctx.ellipse(x + 60, y + 58, 14, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eyes and brows under the hat brim.
  ctx.fillStyle = '#1b1626';
  ctx.beginPath();
  ctx.arc(x + 50, y + 42, 2.5, 0, Math.PI * 2);
  ctx.arc(x + 70, y + 42, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f2ede2';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 44, y + 34);
  ctx.lineTo(x + 56, y + 36);
  ctx.moveTo(x + 64, y + 36);
  ctx.lineTo(x + 76, y + 34);
  ctx.stroke();

  // Yellow sou'wester hat — Bram's silhouette at a hundred paces.
  ctx.fillStyle = '#e8c25e';
  ctx.beginPath();
  ctx.ellipse(x + 60, y + 26, 46, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 30, y + 26);
  ctx.quadraticCurveTo(x + 34, y - 6, x + 60, y - 8);
  ctx.quadraticCurveTo(x + 86, y - 6, x + 90, y + 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9973f';
  ctx.fillRect(x + 30, y + 20, 60, 5);

  // Boots.
  ctx.fillStyle = '#1b1626';
  ctx.fillRect(x + 26, y + 296, 28, 14);
  ctx.fillRect(x + 66, y + 296, 28, 14);
}

/** A gull crossing the dusk sky, wings beating slowly. */
export function drawGull(ctx, t) {
  const period = 26000;
  const p = (t % period) / period;
  const gx = 1280 - p * 1400;
  const gy = 120 + Math.sin(p * Math.PI * 2 * 2) * 26;
  const flap = Math.sin(t / 260) * 10;
  ctx.strokeStyle = '#f2ede2';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(gx - 18, gy - flap);
  ctx.quadraticCurveTo(gx - 6, gy + 4, gx, gy);
  ctx.quadraticCurveTo(gx + 6, gy + 4, gx + 18, gy - flap);
  ctx.stroke();
}

/** A small ship on the horizon — the Meridian, waiting for the light. */
export function drawDistantShip(ctx, t, lampLit) {
  const bobY = Math.sin(t / 900) * 2;
  const x = 1080;
  const y = 452 + bobY;
  ctx.fillStyle = '#141a38';
  ctx.fillRect(x, y, 90, 12);
  ctx.fillRect(x + 30, y - 22, 6, 22);
  ctx.fillRect(x + 56, y - 16, 5, 16);
  // Her running lights blink while the lamp is dark; steady once it burns.
  const blink = lampLit ? 1 : (Math.sin(t / 500) > 0 ? 1 : 0.25);
  ctx.globalAlpha = blink;
  ctx.fillStyle = '#ff5a4e';
  ctx.beginPath();
  ctx.arc(x + 6, y + 2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7dff8a';
  ctx.beginPath();
  ctx.arc(x + 84, y + 2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}
