// audio.js — every sound in the game is synthesized live with WebAudio:
// no audio files, no samples, nothing downloaded. A soft pad hums under the
// dusk; clicks, pickups, the padlock and the foghorn are short oscillator
// gestures. Audio starts only after the player's first gesture.

let ctx = null;
let padNodes = null;
let muted = false;

/** Create (or resume) the audio context. Call from a user gesture. */
export function ensureAudio() {
  if (muted) return null;
  if (!ctx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch (e) {
      return null;
    }
  }
  if (ctx.state === 'suspended') void ctx.resume();
  return ctx;
}

export function setMuted(value) {
  muted = value;
  if (muted && padNodes) {
    try { padNodes.gain.gain.setTargetAtTime(0, ctx.currentTime, 0.1); } catch (e) { /* already gone */ }
    padNodes = null;
  }
}

export function isMuted() {
  return muted;
}

/** One short oscillator note with an envelope. */
function blip(freq, dur, type, vol, when = 0, slideTo = null) {
  const ac = ensureAudio();
  if (!ac) return;
  const t0 = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** A mouse click on anything that answers. */
export function playClick() {
  blip(660, 0.07, 'triangle', 0.12);
}

/** Picking an object up: two rising notes. */
export function playPickup() {
  blip(523, 0.12, 'sine', 0.16);
  blip(784, 0.18, 'sine', 0.14, 0.08);
}

/** The padlock turning: a low clunk and a bright click. */
export function playUnlock() {
  blip(180, 0.12, 'square', 0.1);
  blip(880, 0.1, 'triangle', 0.14, 0.12);
}

/** The lamp catching: a shimmer that rises into a warm chord. */
export function playIgnite() {
  blip(392, 0.5, 'sine', 0.12, 0, 784);
  blip(523, 0.6, 'sine', 0.1, 0.12, 1046);
  blip(659, 0.8, 'sine', 0.1, 0.24);
}

/** The Meridian's foghorn, answering the light from the dark. */
export function playHorn() {
  blip(98, 1.6, 'sawtooth', 0.1, 0, 92);
  blip(147, 1.6, 'sawtooth', 0.06, 0.05, 138);
}

/** The ambient pad: two slow detuned sines and a breath of filtered noise. */
export function startAmbientPad() {
  const ac = ensureAudio();
  if (!ac || padNodes) return;
  const gain = ac.createGain();
  gain.gain.value = 0.035;
  gain.connect(ac.destination);
  const oscs = [110, 164.8, 220].map((f, i) => {
    const o = ac.createOscillator();
    o.type = 'sine';
    o.frequency.value = f;
    o.detune.value = i === 1 ? 4 : -3;
    o.connect(gain);
    o.start();
    return o;
  });
  const lfo = ac.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ac.createGain();
  lfoGain.gain.value = 0.015;
  lfo.connect(lfoGain).connect(gain.gain);
  lfo.start();
  padNodes = { gain, oscs, lfo };
}
