// state.js — the whole game state in one plain object, plus the item catalogue.
// Nothing here touches the canvas or the DOM, so the puzzle logic stays testable.

export const ITEMS = {
  'oil-can': { id: 'oil-can', name: 'Oil Can', blurb: 'Heavy. Full. Smells of lamp oil.' },
  'brass-key': { id: 'brass-key', name: 'Brass Key', blurb: 'Bram\u2019s spare chest key, warm from his coat.' },
  'spare-wick': { id: 'spare-wick', name: 'Spare Wick', blurb: 'Clean cotton wick, still in its paper wrap.' },
};

/** A fresh game: dusk, the lamp dark, the Meridian due at midnight. */
export function createGameState() {
  return {
    startedAt: 0,
    clicks: 0,
    lampLit: false,
    lampOiled: false,
    lampWicked: false,
    chestOpen: false,
    workbenchTaken: false,
    inventory: [],
    selectedItem: null,
    // Captain Bram remembers everything the keeper does.
    bram: {
      talks: 0,
      gaveKey: false,
      chestAsks: 0,
      oilNoticed: false,
      lampPraised: false,
    },
    dialogue: null, // { speaker, text, queue } or null when the box is closed
    toast: null, // short one-line narration shown above the inventory
    ending: false,
    muted: false,
  };
}

/** True when the named item sits in the inventory strip. */
export function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

/** Add an item once; returns false when it was already carried. */
export function giveItem(state, itemId) {
  if (hasItem(state, itemId)) return false;
  state.inventory.push(itemId);
  return true;
}

/** Remove an item; returns false when it was not carried. */
export function takeItem(state, itemId) {
  const at = state.inventory.indexOf(itemId);
  if (at < 0) return false;
  state.inventory.splice(at, 1);
  if (state.selectedItem === itemId) state.selectedItem = null;
  return true;
}

/** The keeper has everything the lamp needs and the lamp is lit: the game is won. */
export function isEnding(state) {
  return state.lampLit === true;
}
