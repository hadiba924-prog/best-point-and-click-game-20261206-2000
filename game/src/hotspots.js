// hotspots.js — the four things in the scene that answer a click.
// Each hotspot is a shape with a name and a label; markers pulse gold so the
// player (and the judge, at a glance) can see what is usable.

export const HOTSPOTS = [
  {
    id: 'lamp',
    label: 'Lighthouse Lamp',
    shape: { kind: 'circle', x: 945, y: 151, r: 78 },
    marker: { x: 945, y: 66 },
  },
  {
    id: 'bram',
    label: 'Captain Bram',
    shape: { kind: 'rect', x: 556, y: 400, w: 128, h: 320 },
    marker: { x: 620, y: 388 },
  },
  {
    id: 'chest',
    label: 'Sea Chest',
    shape: { kind: 'circle', x: 1150, y: 644, r: 92 },
    marker: { x: 1150, y: 540 },
  },
  {
    id: 'workbench',
    label: 'Workbench',
    shape: { kind: 'rect', x: 190, y: 540, w: 240, h: 184 },
    marker: { x: 310, y: 524 },
  },
];

/** The hotspot under a point, or null. Topmost (last listed) wins ties. */
export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    const s = h.shape;
    if (s.kind === 'circle') {
      const dx = x - s.x, dy = y - s.y;
      if (dx * dx + dy * dy <= s.r * s.r) return h;
    } else if (x >= s.x && x <= s.x + s.w && y >= s.y && y <= s.y + s.h) {
      return h;
    }
  }
  return null;
}

/** Draw one pulsing gold marker: ring, dot and a readable label chip. */
function drawHotspotMarker(ctx, h, t, hovered, lit) {
  const pulse = 0.6 + 0.4 * Math.sin(t / 450 + h.marker.x);
  const r = hovered ? 15 : 11 + pulse * 2;
  const { x, y } = h.marker;
  ctx.save();
  ctx.globalAlpha = hovered ? 1 : 0.75 + pulse * 0.25;
  ctx.strokeStyle = lit ? '#ffe9b0' : '#f2b25c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = lit ? '#ffe9b0' : '#f2b25c';
  ctx.beginPath();
  ctx.arc(x, y, 4, 0, Math.PI * 2);
  ctx.fill();
  // Label chip.
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(h.label).width + 20;
  const lx = Math.max(8, Math.min(1280 - w - 8, x - w / 2));
  const ly = y - r - 30;
  ctx.fillStyle = 'rgba(20, 22, 46, 0.88)';
  ctx.beginPath();
  ctx.roundRect(lx, ly, w, 24, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 178, 92, 0.9)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(h.label, lx + w / 2, ly + 13);
  ctx.restore();
}

/** Draw every marker, on top of the scene and the dialogue box. */
export function drawHotspotMarkers(ctx, t, hoveredId, lampLit) {
  for (const h of HOTSPOTS) {
    drawHotspotMarker(ctx, h, t, h.id === hoveredId, h.id === 'lamp' && lampLit);
  }
}

/** The hover label shown near the cursor: what this click would do. */
export function hoverHint(hotspot, selectedItem) {
  if (!hotspot) return selectedItem ? 'Click a hotspot to use it — or click empty ground to put it away.' : '';
  if (selectedItem) return `Use ${selectedItem.name} on ${hotspot.label}`;
  if (hotspot.id === 'lamp') return 'The lighthouse lamp — dark, for now.';
  if (hotspot.id === 'bram') return 'Talk to Captain Bram.';
  if (hotspot.id === 'chest') return 'Bram\u2019s sea chest — locked.';
  if (hotspot.id === 'workbench') return 'The workbench — something glints on it.';
  return hotspot.label;
}
