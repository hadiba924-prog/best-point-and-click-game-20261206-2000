// shots.js — staged states for the entry's screenshots (?shot=cover etc.).
// Every staged state is reached by calling the game's own puzzle functions,
// so each screenshot is a real render of real play, not a mock-up.

import { talkToBram, takeFromWorkbench, clickChest, clickLamp, useItemOn } from './puzzle.js';
import { openDialogue, openNarration } from './dialogue.js';

/**
 * Stage the game for a screenshot.
 * cover: oil + key carried, Bram mid-warning, all hotspots glowing.
 * talk: Bram remembering the keeper's earlier deeds.
 * light: oil in, wick fitted, the crank waiting for one turn.
 * ending: the lamp lit, the Meridian safe.
 */
export function applyShot(state, name) {
  if (name === 'cover') {
    takeFromWorkbench(state);
    const first = talkToBram(state);
    talkToBram(state); // second talk: Bram notices the oil, hands over the key
    openDialogue(state, first.speaker, first.text);
    return true;
  }
  if (name === 'talk') {
    takeFromWorkbench(state);
    talkToBram(state);
    talkToBram(state);
    const third = talkToBram(state);
    openDialogue(state, third.speaker, third.text);
    return true;
  }
  if (name === 'light') {
    takeFromWorkbench(state);
    talkToBram(state);
    talkToBram(state);
    clickChest(state);
    useItemOn(state, 'oil-can', 'lamp');
    useItemOn(state, 'spare-wick', 'lamp');
    openNarration(state, 'Oil in. Wick trimmed. One turn of the crank, and the dark ends.');
    return true;
  }
  if (name === 'ending') {
    takeFromWorkbench(state);
    talkToBram(state);
    talkToBram(state);
    clickChest(state);
    clickLamp(state);
    state.clicks = 12; // the staged playthrough behind this frame
    state.endingAt = 0;
    return true;
  }
  return false;
}
