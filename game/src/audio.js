// audio.js — tiny synthesized WebAudio sounds. No audio files, no network:
// every cue is a few oscillator notes shaped with a gain envelope. The
// context is created lazily on the first user gesture (browser autoplay
// rules) and every call is a safe no-op until then or when muted.

let context = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMuted() {
  muted = !muted;
  return muted;
}

/** Create/resume the AudioContext; call from a click or key handler. */
export function unlockAudio() {
  if (typeof window === 'undefined') return;
  if (!context) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    context = new Ctor();
  }
  if (context.state === 'suspended') context.resume();
}

function tone({ freq, endFreq = freq, type = 'sine', at = 0, dur = 0.16, gain = 0.16 }) {
  if (!context || muted) return;
  const start = context.currentTime + at;
  const osc = context.createOscillator();
  const amp = context.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), start + dur);
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.exponentialRampToValueAtTime(gain, start + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(amp).connect(context.destination);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

/** Soft tick for buttons and plate selection. */
export function playClick() {
  tone({ freq: 660, endFreq: 520, type: 'triangle', dur: 0.07, gain: 0.08 });
}

/** Bright two-note chime when a difference is found; pitch rises with progress. */
export function playFound(foundSoFar = 1) {
  const base = 523.25 * Math.pow(2, Math.min(foundSoFar, 8) / 12);
  tone({ freq: base, type: 'sine', dur: 0.18, gain: 0.16 });
  tone({ freq: base * 1.5, type: 'sine', at: 0.07, dur: 0.22, gain: 0.14 });
}

/** Low buzz for a wrong click. */
export function playWrong() {
  tone({ freq: 160, endFreq: 110, type: 'sawtooth', dur: 0.18, gain: 0.07 });
}

/** Gentle shimmer when a hint ring appears. */
export function playHint() {
  tone({ freq: 880, endFreq: 1320, type: 'sine', dur: 0.3, gain: 0.08 });
}

/** Little fanfare arpeggio when a plate is completed. */
export function playWin() {
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    tone({ freq, type: 'triangle', at: i * 0.11, dur: 0.34, gain: 0.15 });
  });
  tone({ freq: 1318.5, type: 'sine', at: 0.46, dur: 0.5, gain: 0.1 });
}
