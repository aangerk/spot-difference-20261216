// WebAudio synth: every sound is oscillators, no files, no network.
// The context is created lazily on the first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = Boolean(value); }
export function isMuted() { return muted; }

function ensureContext() {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, { at = 0, dur = 0.18, type = 'sine', gain = 0.16 } = {}) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const t0 = ac.currentTime + at;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A find chimes higher as the streak climbs: a little pentatonic ladder.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];
export function playFound(streak) {
  const base = LADDER[Math.min(streak - 1, LADDER.length - 1)] ?? 523.25;
  tone(base, { dur: 0.22, type: 'triangle', gain: 0.2 });
  tone(base * 1.5, { at: 0.07, dur: 0.26, type: 'sine', gain: 0.14 });
}

export function playMiss() {
  tone(196, { dur: 0.16, type: 'square', gain: 0.06 });
  tone(147, { at: 0.09, dur: 0.2, type: 'square', gain: 0.05 });
}

export function playHint() {
  tone(987.77, { dur: 0.14, type: 'sine', gain: 0.1 });
  tone(1318.51, { at: 0.11, dur: 0.2, type: 'sine', gain: 0.1 });
}

export function playClick() {
  tone(740, { dur: 0.06, type: 'triangle', gain: 0.07 });
}

export function playComplete() {
  [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
    tone(f, { at: i * 0.12, dur: 0.34, type: 'triangle', gain: 0.16 }));
  tone(1567.98, { at: 0.5, dur: 0.5, type: 'sine', gain: 0.1 });
}

export function playFail() {
  [392, 329.63, 261.63].forEach((f, i) =>
    tone(f, { at: i * 0.16, dur: 0.3, type: 'triangle', gain: 0.12 }));
}

export function playTick() {
  tone(1174.66, { dur: 0.05, type: 'sine', gain: 0.05 });
}
