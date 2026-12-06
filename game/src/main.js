// main.js — boots the game, routes every click and key, and runs the frame loop.
// Clicks answer at once: there is no walking, no waiting, no loading.

import { VIEW_W, VIEW_H } from './scene.js';
import { createGameState, ITEMS } from './state.js';
import { talkToBram, takeFromWorkbench, clickChest, clickLamp, useItemOn } from './puzzle.js';
import { hotspotAt, hoverHint } from './hotspots.js';
import { openDialogue, openNarration, closeDialogue } from './dialogue.js';
import { slotAt } from './inventory.js';
import { drawFrame } from './render.js';
import { applyShot } from './shots.js';
import {
  ensureAudio, startAmbientPad, setMuted, playClick, playPickup, playUnlock,
  playIgnite, playHorn,
} from './audio.js';
import { MUTE_BUTTON, RESTART_BUTTON, ENDING_BUTTON, insideRect } from './ui.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const game = { state: createGameState() };
let hover = { hotspotId: null, slot: -1, hint: '', x: null, y: null };

/** Show a one-line narration above the inventory strip. */
function toast(text) {
  game.state.toast = { text, at: performance.now() };
}

/** Restart from dusk: a fresh lamp, a fresh night. */
function restartGame() {
  game.state = createGameState();
  hover = { hotspotId: null, slot: -1, hint: '', x: null, y: null };
  toast('Dusk settles over Gull Rock. The lamp is dark.');
}

/** Run one hotspot's own action, with no item in hand. */
function actOnHotspot(id) {
  const s = game.state;
  if (id === 'bram') {
    const line = talkToBram(s);
    openDialogue(s, line.speaker, line.text);
    playClick();
  } else if (id === 'workbench') {
    const r = takeFromWorkbench(s);
    toast(r.line);
    if (r.took) playPickup(); else playClick();
  } else if (id === 'chest') {
    const r = clickChest(s);
    toast(r.line);
    if (r.opened && !r.already) playUnlock(); else playClick();
  } else if (id === 'lamp') {
    const r = clickLamp(s);
    if (r.lit && !r.already) {
      playIgnite();
      setTimeout(() => playHorn(), 900);
      s.endingAt = performance.now() + 1400;
      setTimeout(() => { s.ending = true; }, 1400);
    } else {
      openNarration(s, r.line);
      playClick();
    }
  }
}

/** Use the selected inventory item on a hotspot. */
function useSelectedOn(id) {
  const s = game.state;
  const itemId = s.selectedItem;
  if (!itemId) return;
  const r = useItemOn(s, itemId, id);
  s.selectedItem = null;
  if (r.openChest) {
    const opened = clickChest(s);
    toast(opened.line);
    playUnlock();
    return;
  }
  toast(r.line);
  if (r.ok) playPickup(); else playClick();
}

/** One click in the scene, in canvas coordinates. */
function handleClick(x, y) {
  const s = game.state;
  s.clicks += 1;
  ensureAudio();
  startAmbientPad();

  if (s.ending) {
    if (insideRect(x, y, ENDING_BUTTON)) restartGame();
    return;
  }
  if (insideRect(x, y, MUTE_BUTTON)) {
    setMuted(!s.muted);
    s.muted = !s.muted;
    if (!s.muted) ensureAudio();
    return;
  }
  if (insideRect(x, y, RESTART_BUTTON)) {
    restartGame();
    return;
  }
  if (s.dialogue) {
    closeDialogue(s);
    return;
  }
  const slot = slotAt(s, x, y);
  if (slot >= 0) {
    const itemId = s.inventory[slot];
    s.selectedItem = s.selectedItem === itemId ? null : itemId;
    playClick();
    return;
  }
  const hotspot = hotspotAt(x, y);
  if (hotspot) {
    if (s.selectedItem) useSelectedOn(hotspot.id);
    else actOnHotspot(hotspot.id);
    return;
  }
  // Empty ground: put the item away.
  s.selectedItem = null;
}

/** Canvas coordinates from a pointer event. */
function eventPoint(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (VIEW_W / rect.width),
    y: (e.clientY - rect.top) * (VIEW_H / rect.height),
  };
}

canvas.addEventListener('pointermove', (e) => {
  const p = eventPoint(e);
  const s = game.state;
  const hotspot = s.dialogue || s.ending ? null : hotspotAt(p.x, p.y);
  const slot = s.dialogue || s.ending ? -1 : slotAt(s, p.x, p.y);
  let hint = '';
  if (slot >= 0) {
    const item = ITEMS[s.inventory[slot]];
    hint = `${item.name} — ${item.blurb}`;
  } else if (hotspot) {
    hint = hoverHint(hotspot, s.selectedItem ? ITEMS[s.selectedItem] : null);
  } else if (s.selectedItem) {
    hint = 'Click a hotspot to use it — or empty ground to put it away.';
  }
  hover = { hotspotId: hotspot ? hotspot.id : null, slot, hint, x: p.x, y: p.y };
  canvas.style.cursor = (hotspot || slot >= 0 || insideRect(p.x, p.y, MUTE_BUTTON) || insideRect(p.x, p.y, RESTART_BUTTON) || (s.ending && insideRect(p.x, p.y, ENDING_BUTTON))) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (e) => {
  const p = eventPoint(e);
  handleClick(p.x, p.y);
});

document.addEventListener('keydown', (e) => {
  const s = game.state;
  if (e.key === 'Escape') {
    if (s.dialogue) closeDialogue(s);
    else s.selectedItem = null;
  } else if (e.key === ' ' || e.key === 'Enter') {
    if (s.dialogue) { closeDialogue(s); e.preventDefault(); }
  } else if (e.key >= '1' && e.key <= '3') {
    const itemId = s.inventory[Number(e.key) - 1];
    if (itemId) s.selectedItem = s.selectedItem === itemId ? null : itemId;
  } else if (e.key === 'm' || e.key === 'M') {
    setMuted(!s.muted);
    s.muted = !s.muted;
  } else if (e.key === 'r' || e.key === 'R') {
    restartGame();
  }
});

/** The frame loop: one painted frame per animation frame. */
function loop(t) {
  drawFrame(ctx, game.state, t, hover);
  requestAnimationFrame(loop);
}

// Stage a screenshot state when the page is opened with ?shot=cover|talk|light|ending.
const shot = new URLSearchParams(window.location.search).get('shot');
if (shot) applyShot(game.state, shot);
else toast('Dusk settles over Gull Rock. The lamp is dark.');

// Debug handle for headless playtests: state and a click helper.
window.__gullrock = {
  get state() { return game.state; },
  clickAt(x, y) { handleClick(x, y); },
  restart: restartGame,
};

requestAnimationFrame(loop);
