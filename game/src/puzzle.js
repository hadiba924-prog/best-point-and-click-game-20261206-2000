// puzzle.js — the whole puzzle chain of Gull Rock, as pure functions on state.
// The chain is driven by the story, not by trying every item on everything:
// each object has one honest use, and every wrong use gets a story answer.
// Depends only on state.js, so it runs in Node for tests as well as in the browser.

import { createGameState, giveItem, hasItem } from './state.js';

export { createGameState };

/** Captain Bram's lines. He remembers every visit, every question, every deed. */
export function talkToBram(state) {
  const b = state.bram;
  b.talks += 1;

  if (state.lampLit) {
    b.lampPraised = true;
    return {
      speaker: 'Captain Bram',
      text: 'There she burns! Look at her — the Meridian will see that light ten miles out. You did it, keeper. You did it.',
    };
  }

  if (b.talks === 1 && b.chestAsks < 3) {
    return {
      speaker: 'Captain Bram',
      text: 'Keeper! The Meridian comes at midnight, and your lamp sits dark. She needs oil, a fresh wick, and a turn of the crank — or she\u2019ll find the rocks instead of the harbour.',
    };
  }

  // He noticed the oil can on the second visit and hands over his key.
  if (!b.gaveKey) {
    if (hasItem(state, 'oil-can')) {
      b.oilNoticed = true;
      b.gaveKey = true;
      giveItem(state, 'brass-key');
      return {
        speaker: 'Captain Bram',
        text: 'Ah — you\u2019ve got the oil. Good. Here, take my spare key. The fresh wick is locked in my sea chest, there by the rocks. The lamp still needs the wick, mind.',
      };
    }
    if (b.chestAsks >= 3) {
      return {
        speaker: 'Captain Bram',
        text: 'Third time you\u2019ve asked about that chest, keeper. It\u2019s locked, and the key is right here in my coat — but first fetch the oil from the workbench, or the wick does you no good.',
      };
    }
    if (b.talks === 1) {
      return {
        speaker: 'Captain Bram',
        text: 'Keeper! The Meridian comes at midnight, and your lamp sits dark. She needs oil, a fresh wick, and a turn of the crank — or she\u2019ll find the rocks instead of the harbour.',
      };
    }
    return {
      speaker: 'Captain Bram',
      text: 'The oil can sits on the workbench, keeper. Fetch it first — then we\u2019ll talk about my chest and its wick.',
    };
  }

  if (!state.chestOpen) {
    return {
      speaker: 'Captain Bram',
      text: 'The key\u2019s in your pocket now, keeper. My chest, by the rocks — the wick is inside. Then oil the lamp, fit the wick, and turn the crank.',
    };
  }

  if (!state.lampLit) {
    return {
      speaker: 'Captain Bram',
      text: 'You\u2019ve got the wick! Now the lamp, keeper — oil in, wick in, crank round. The Meridian is counting on that light.',
    };
  }

  return { speaker: 'Captain Bram', text: 'The light is lit. Go on, keeper — watch her burn.' };
}

/** The workbench holds one thing: the oil can. */
export function takeFromWorkbench(state) {
  if (state.workbenchTaken) {
    return { took: null, line: 'The workbench is bare now — only sawdust and a cold mug of tea.' };
  }
  state.workbenchTaken = true;
  giveItem(state, 'oil-can');
  return { took: 'oil-can', line: 'The oil can. Heavy. Full. This is what the lamp has been waiting for.' };
}

/** Try the sea chest. It opens only with Bram's brass key, and it holds the wick. */
export function clickChest(state) {
  if (state.chestOpen) {
    return { opened: true, already: true, line: 'The chest stands open and empty. Its wick is already in your pocket.' };
  }
  if (!hasItem(state, 'brass-key')) {
    state.bram.chestAsks += 1;
    return { opened: false, line: 'Locked tight. A brass padlock, salt-stained — and the key is with Bram.' };
  }
  state.chestOpen = true;
  giveItem(state, 'spare-wick');
  return { opened: true, line: 'The key turns. Inside, wrapped in paper: a clean spare wick. The lamp can breathe again.' };
}

/** Use a carried item on a hotspot. Every wrong pair answers in story, never "that doesn't work". */
export function useItemOn(state, itemId, target) {
  if (!hasItem(state, itemId)) return { ok: false, line: 'You don\u2019t carry that.' };

  if (target === 'lamp') {
    if (itemId === 'oil-can') {
      if (state.lampOiled) return { ok: false, line: 'The lamp is already full of oil. It needs a wick now, not more oil.' };
      state.lampOiled = true;
      return { ok: true, line: 'You pour the oil in, slow and steady. The lamp drinks it down.' };
    }
    if (itemId === 'spare-wick') {
      if (!state.lampOiled) return { ok: false, line: 'A dry wick in a dry lamp is no good. Oil first.' };
      if (state.lampWicked) return { ok: false, line: 'The wick is already fitted, trimmed and waiting.' };
      state.lampWicked = true;
      return { ok: true, line: 'You fit the wick and trim it true. Now the crank — one good turn.' };
    }
    if (itemId === 'brass-key') {
      return { ok: false, line: 'The lamp needs oil, not a key. Put the key away, keeper.' };
    }
  }

  if (target === 'chest') {
    if (itemId === 'brass-key') return { ok: true, line: 'The key turns.', openChest: true };
    if (itemId === 'oil-can') return { ok: false, line: 'Oil won\u2019t open a lock. The chest wants its key.' };
    if (itemId === 'spare-wick') return { ok: false, line: 'The wick belongs in the lamp, not in a locked chest.' };
  }

  if (target === 'bram') {
    if (itemId === 'oil-can') return { ok: false, line: 'Bram laughs and waves it off. \u201cSave it for the lamp, keeper — I\u2019m past drinking lamp oil.\u201d' };
    if (itemId === 'brass-key') return { ok: false, line: '\u201cThat\u2019s my key you\u2019re holding,\u201d Bram says. \u201cKeep it. The chest is yours to open.\u201d' };
    if (itemId === 'spare-wick') return { ok: false, line: 'Bram nods at the wick. \u201cGood. Now put it where it belongs — in the lamp.\u201d' };
  }

  if (target === 'workbench') {
    return { ok: false, line: 'There\u2019s nothing here that wants that.' };
  }

  return { ok: false, line: 'That doesn\u2019t fit here.' };
}

/** Click the lighthouse lamp: the heart of the game.
 * Carrying the oil and the wick is enough — the keeper pours and fits them
 * as part of turning the crank, so a click on the lamp always moves forward. */
export function clickLamp(state) {
  if (state.lampLit) {
    return { lit: true, already: true, line: 'The lamp burns bright and steady, sweeping the dark. The Meridian will see it.' };
  }
  if (!state.lampOiled && !hasItem(state, 'oil-can')) {
    return { lit: false, line: 'The lamp is dark and dry. It needs oil — and a fresh wick — before the crank will do any good.' };
  }
  if (!state.lampWicked && !hasItem(state, 'spare-wick')) {
    return { lit: false, line: 'Oil\u2019s in, but the old wick is burnt to a stump. Fit the spare wick first.' };
  }
  state.lampOiled = true;
  state.lampWicked = true;
  state.lampLit = true;
  state.ending = true;
  return { lit: true, line: 'You pour the oil, fit the wick, and turn the crank. The wick catches — and Gull Rock blazes back to life.' };
}
