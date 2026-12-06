// scene.js — paints the whole backdrop of Gull Rock on the canvas.
// Every pixel is drawn by hand with gradients and shapes: dusk sky, sea,
// cliff, lighthouse, cottage porch and workbench. No image files, no network.

export const VIEW_W = 1280;
export const VIEW_H = 800;
export const SEA_Y = 430; // horizon line
export const FLOOR_Y = 724; // where the inventory strip begins

/** Small deterministic speckle so the paint feels hand-made, not flat. */
function speckle(ctx, x, y, w, h, count, color, seed) {
  let s = seed;
  const rand = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const px = x + rand() * w;
    const py = y + rand() * h;
    const r = 0.6 + rand() * 1.8;
    ctx.globalAlpha = 0.05 + rand() * 0.12;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

/** The dusk sky: indigo overhead melting into a band of amber at the horizon. */
export function paintDuskSky(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, SEA_Y);
  g.addColorStop(0, '#1b2340');
  g.addColorStop(0.45, '#3a3f6e');
  g.addColorStop(0.75, '#8a5570');
  g.addColorStop(0.92, '#d98a4e');
  g.addColorStop(1, '#f2b25c');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, SEA_Y);

  // Low sun, half sunk, and its glow on the horizon.
  const sunX = 300, sunY = SEA_Y - 18;
  const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 260);
  glow.addColorStop(0, 'rgba(255, 214, 130, 0.95)');
  glow.addColorStop(0.35, 'rgba(255, 170, 90, 0.45)');
  glow.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, VIEW_W, SEA_Y);
  ctx.fillStyle = '#ffe9b0';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 26, 0, Math.PI * 2);
  ctx.fill();

  // Early stars pricking through the indigo overhead.
  ctx.fillStyle = '#e8ecff';
  const stars = [[80, 60], [180, 34], [420, 80], [640, 44], [760, 96], [980, 52], [1140, 90], [1220, 40], [540, 120], [880, 130]];
  for (const [sx, sy] of stars) {
    ctx.globalAlpha = 0.35 + 0.3 * Math.sin(t / 900 + sx);
    ctx.beginPath();
    ctx.arc(sx, sy, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Thin clouds catching the last light.
  ctx.fillStyle = 'rgba(233, 150, 110, 0.35)';
  for (const [cx, cy, cw] of [[120, 150, 260], [700, 110, 300], [1020, 200, 220]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw / 2, 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** The sea: dark swells with a path of sunset gold and slow rolling waves. */
export function paintSea(ctx, t) {
  const g = ctx.createLinearGradient(0, SEA_Y, 0, FLOOR_Y);
  g.addColorStop(0, '#4a4a72');
  g.addColorStop(0.5, '#232c52');
  g.addColorStop(1, '#141a38');
  ctx.fillStyle = g;
  ctx.fillRect(0, SEA_Y, VIEW_W, FLOOR_Y - SEA_Y);

  // Sunset path on the water.
  const path = ctx.createLinearGradient(0, SEA_Y, 0, FLOOR_Y);
  path.addColorStop(0, 'rgba(242, 178, 92, 0.55)');
  path.addColorStop(1, 'rgba(242, 178, 92, 0)');
  ctx.fillStyle = path;
  ctx.beginPath();
  ctx.moveTo(220, SEA_Y);
  ctx.lineTo(380, SEA_Y);
  ctx.lineTo(520, FLOOR_Y);
  ctx.lineTo(80, FLOOR_Y);
  ctx.closePath();
  ctx.fill();

  // Rolling wave lines, drifting with time.
  ctx.strokeStyle = 'rgba(200, 210, 255, 0.28)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row++) {
    const y = SEA_Y + 46 + row * 62;
    ctx.beginPath();
    for (let x = 0; x <= VIEW_W; x += 16) {
      const yy = y + Math.sin(x / 90 + t / 1100 + row * 1.7) * 5;
      if (x === 0) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  speckle(ctx, 0, SEA_Y, VIEW_W, FLOOR_Y - SEA_Y, 90, '#cdd6ff', 7);
}

/** The cliff the lighthouse stands on, and the rocks at the water's edge. */
export function paintCliff(ctx) {
  ctx.fillStyle = '#2c2438';
  ctx.beginPath();
  ctx.moveTo(820, FLOOR_Y);
  ctx.lineTo(860, 540);
  ctx.lineTo(940, 500);
  ctx.lineTo(1010, 520);
  ctx.lineTo(1100, 470);
  ctx.lineTo(1200, 500);
  ctx.lineTo(1280, 470);
  ctx.lineTo(1280, FLOOR_Y);
  ctx.closePath();
  ctx.fill();

  // Warm rim light on the cliff edge where the sunset catches it.
  ctx.strokeStyle = 'rgba(242, 178, 92, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(860, 540);
  ctx.lineTo(940, 500);
  ctx.lineTo(1010, 520);
  ctx.lineTo(1100, 470);
  ctx.lineTo(1200, 500);
  ctx.lineTo(1280, 470);
  ctx.stroke();

  ctx.fillStyle = '#3a2f4d';
  for (const [rx, ry, rw, rh] of [[880, 600, 90, 34], [1000, 650, 110, 40], [1160, 620, 80, 30]]) {
    ctx.beginPath();
    ctx.ellipse(rx, ry, rw / 2, rh / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  speckle(ctx, 820, 470, 460, 254, 120, '#57456e', 21);
}

/**
 * The lighthouse itself — the scene's focal point.
 * lampLit swaps the dark lamp room for a burning one with a sweeping beam.
 */
export function paintLighthouse(ctx, t, lampLit) {
  // Tower: pale stone with dusk shadow on one side.
  ctx.fillStyle = '#e8dcc8';
  ctx.beginPath();
  ctx.moveTo(906, 560);
  ctx.lineTo(922, 196);
  ctx.lineTo(968, 196);
  ctx.lineTo(984, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#c9b69a';
  ctx.beginPath();
  ctx.moveTo(945, 196);
  ctx.lineTo(968, 196);
  ctx.lineTo(984, 560);
  ctx.lineTo(960, 560);
  ctx.closePath();
  ctx.fill();

  // Red bands, the lighthouse's own livery.
  ctx.fillStyle = '#a63d2f';
  for (const [by, bh] of [[300, 42], [420, 42]]) {
    ctx.beginPath();
    ctx.moveTo(912 + (by - 196) * 0.045, by);
    ctx.lineTo(978 - (by - 196) * 0.045, by);
    ctx.lineTo(978 - (by + bh - 196) * 0.045, by + bh);
    ctx.lineTo(912 + (by + bh - 196) * 0.045, by + bh);
    ctx.closePath();
    ctx.fill();
  }

  // Gallery rail and lamp room.
  ctx.fillStyle = '#2c2438';
  ctx.fillRect(908, 184, 74, 14);
  ctx.fillStyle = lampLit ? '#ffd97a' : '#3a3348';
  ctx.fillRect(918, 118, 54, 66);
  ctx.fillStyle = '#1b1626';
  ctx.fillRect(914, 112, 62, 8);
  ctx.fillRect(914, 184, 62, 6);
  // Lamp-room mullions.
  ctx.fillStyle = '#1b1626';
  ctx.fillRect(934, 118, 4, 66);
  ctx.fillRect(952, 118, 4, 66);
  // Roof cap.
  ctx.fillStyle = '#a63d2f';
  ctx.beginPath();
  ctx.moveTo(910, 112);
  ctx.lineTo(980, 112);
  ctx.lineTo(945, 82);
  ctx.closePath();
  ctx.fill();

  if (lampLit) {
    // The burning lamp: hot core, halo, and a slow sweeping beam.
    const flicker = 0.85 + 0.15 * Math.sin(t / 130);
    const halo = ctx.createRadialGradient(945, 151, 6, 945, 151, 150);
    halo.addColorStop(0, `rgba(255, 224, 130, ${0.85 * flicker})`);
    halo.addColorStop(0.4, 'rgba(255, 190, 90, 0.35)');
    halo.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = halo;
    ctx.fillRect(795, 1, 300, 300);
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(945, 151, 14 + 3 * flicker, 0, Math.PI * 2);
    ctx.fill();

    const angle = -0.5 + 0.9 * Math.sin(t / 2600);
    const beamLen = 700;
    const bx = 945 + Math.cos(angle) * beamLen;
    const by = 151 + Math.sin(angle) * beamLen * 0.4;
    const beam = ctx.createLinearGradient(945, 151, bx, by);
    beam.addColorStop(0, 'rgba(255, 230, 150, 0.5)');
    beam.addColorStop(1, 'rgba(255, 230, 150, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(945, 138);
    ctx.lineTo(bx, by - 46);
    ctx.lineTo(bx, by + 46);
    ctx.lineTo(945, 164);
    ctx.closePath();
    ctx.fill();
  } else {
    // Dark lamp: a cold glint only.
    ctx.fillStyle = 'rgba(200, 210, 255, 0.25)';
    ctx.fillRect(924, 126, 10, 50);
  }

  // Door at the tower foot.
  ctx.fillStyle = '#2c2438';
  ctx.beginPath();
  ctx.arc(945, 560, 22, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(923, 538, 44, 22);
}

/** The keeper's cottage porch: deck, wall, door and the workbench. */
export function paintPorch(ctx, workbenchTaken) {
  // Cottage wall and door, far left.
  ctx.fillStyle = '#6d5138';
  ctx.fillRect(0, 380, 170, 344);
  ctx.fillStyle = '#5a4029';
  ctx.fillRect(0, 380, 170, 10);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(28, 470, 84, 254);
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.arc(100, 600, 5, 0, Math.PI * 2);
  ctx.fill();
  // A small round window, lamplit from inside.
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(140, 430, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(140, 430, 16, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(124, 430); ctx.lineTo(156, 430);
  ctx.moveTo(140, 414); ctx.lineTo(140, 446);
  ctx.stroke();

  // Wooden deck planks.
  ctx.fillStyle = '#7a5c3d';
  ctx.fillRect(0, 620, 860, 104);
  ctx.strokeStyle = 'rgba(40, 26, 12, 0.5)';
  ctx.lineWidth = 2;
  for (let x = 0; x <= 860; x += 86) {
    ctx.beginPath();
    ctx.moveTo(x, 620);
    ctx.lineTo(x, 724);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, 672);
  ctx.lineTo(860, 672);
  ctx.stroke();
  speckle(ctx, 0, 620, 860, 104, 70, '#4a3220', 99);
}

/** The workbench: trestle table; the oil can sits on it until taken. */
export function paintWorkbench(ctx, workbenchTaken) {
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(200, 596, 220, 14);
  ctx.fillRect(212, 610, 12, 114);
  ctx.fillRect(396, 610, 12, 114);
  ctx.fillStyle = '#5f4128';
  ctx.fillRect(200, 596, 220, 14);
  // Tools scattered on the bench.
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(360, 586, 44, 8);
  ctx.fillStyle = '#a63d2f';
  ctx.fillRect(352, 582, 10, 14);
  ctx.fillStyle = '#c9b69a';
  ctx.fillRect(232, 588, 30, 8);

  if (!workbenchTaken) {
    paintOilCan(ctx, 300, 560, 1);
  }
}

/** A brass oil can, drawn once here and reused in the inventory strip. */
export function paintOilCan(ctx, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#c9973f';
  ctx.beginPath();
  ctx.moveTo(-16, 8);
  ctx.lineTo(-16, -12);
  ctx.quadraticCurveTo(-16, -22, -6, -22);
  ctx.lineTo(6, -22);
  ctx.quadraticCurveTo(16, -22, 16, -12);
  ctx.lineTo(16, 8);
  ctx.quadraticCurveTo(16, 14, 8, 14);
  ctx.lineTo(-8, 14);
  ctx.quadraticCurveTo(-16, 14, -16, 8);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c25e';
  ctx.fillRect(-14, -10, 5, 20);
  // Spout.
  ctx.strokeStyle = '#c9973f';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(14, -14);
  ctx.lineTo(28, -26);
  ctx.stroke();
  // Handle.
  ctx.strokeStyle = '#8a6a24';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -22, 10, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}

/** A brass key, drawn once here and reused in the inventory strip. */
export function paintBrassKey(ctx, cx, cy, scale, angle = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.strokeStyle = '#e8c25e';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-10, 0, 8, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-2, 0);
  ctx.lineTo(22, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(14, 0);
  ctx.lineTo(14, 9);
  ctx.moveTo(21, 0);
  ctx.lineTo(21, 9);
  ctx.stroke();
  ctx.restore();
}

/** A spare wick in its paper wrap, for the inventory strip. */
export function paintSpareWick(ctx, cx, cy, scale) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#efe6d0';
  ctx.fillRect(-14, -12, 28, 24);
  ctx.strokeStyle = '#b8a888';
  ctx.lineWidth = 2;
  ctx.strokeRect(-14, -12, 28, 24);
  ctx.strokeStyle = '#f5efdd';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, -12);
  ctx.lineTo(-8, 12);
  ctx.moveTo(0, -12);
  ctx.lineTo(0, 12);
  ctx.moveTo(8, -12);
  ctx.lineTo(8, 12);
  ctx.stroke();
  ctx.restore();
}

/** The locked sea chest on the rocks, right side. */
export function paintSeaChest(ctx, chestOpen) {
  ctx.fillStyle = '#4a3220';
  ctx.beginPath();
  ctx.moveTo(1064, 692);
  ctx.lineTo(1064, 620);
  ctx.quadraticCurveTo(1064, 596, 1090, 596);
  ctx.lineTo(1210, 596);
  ctx.quadraticCurveTo(1236, 596, 1236, 620);
  ctx.lineTo(1236, 692);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5f4128';
  ctx.fillRect(1064, 640, 172, 10);
  // Iron bands.
  ctx.fillStyle = '#2c2438';
  ctx.fillRect(1090, 596, 10, 96);
  ctx.fillRect(1200, 596, 10, 96);
  if (chestOpen) {
    // Lid swung open, standing behind the chest like a raised hatch.
    ctx.fillStyle = '#6d5138';
    ctx.beginPath();
    ctx.moveTo(1080, 600);
    ctx.lineTo(1040, 512);
    ctx.lineTo(1180, 512);
    ctx.lineTo(1220, 600);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2c2438';
    ctx.fillRect(1088, 512, 10, 88);
    ctx.fillRect(1202, 512, 10, 88);
    ctx.fillStyle = '#1b1626';
    ctx.fillRect(1072, 620, 156, 26);
  } else {
    // Brass padlock.
    ctx.fillStyle = '#e8c25e';
    ctx.fillRect(1140, 636, 20, 18);
    ctx.strokeStyle = '#e8c25e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(1150, 636, 9, Math.PI, 0);
    ctx.stroke();
  }
}
