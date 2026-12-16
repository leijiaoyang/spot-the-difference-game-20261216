// Twin Lanterns — every sound is synthesised with WebAudio; no audio files.
// A soft pentatonic chime climbs with the streak, misclicks thud, hints shimmer.

let ctx = null;
let master = null;
let muted = false;
let ambientNodes = null;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.9;
}
export function isMuted() { return muted; }

// Browsers only start audio after a gesture; call this from any click/key.
export function unlockAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  startAmbient();
}

function tone(freq, { type = 'sine', at = 0, dur = 0.35, gain = 0.16, slideTo = null } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  env.gain.setValueAtTime(0, t0);
  env.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(env).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ at = 0, dur = 0.12, gain = 0.1, freq = 900 } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + at;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const env = ctx.createGain();
  env.gain.setValueAtTime(gain, t0);
  env.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(env).connect(master);
  src.start(t0);
}

// Pentatonic ladder so chained finds sing upward instead of repeating.
const LADDER = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51, 1567.98, 1760.0, 2093.0, 2349.32];

export function playFound(streak) {
  const note = LADDER[Math.min(streak, LADDER.length - 1)];
  tone(note, { type: 'sine', dur: 0.5, gain: 0.2 });
  tone(note * 2, { type: 'sine', dur: 0.32, gain: 0.07 });
  tone(note * 1.5, { type: 'triangle', at: 0.055, dur: 0.4, gain: 0.1 });
  noiseBurst({ dur: 0.07, gain: 0.035, freq: 3200 });
}

export function playMisclick() {
  tone(150, { type: 'triangle', dur: 0.22, gain: 0.18, slideTo: 82 });
  noiseBurst({ dur: 0.09, gain: 0.06, freq: 380 });
}

export function playHint() {
  [1567.98, 2093.0, 2637.02].forEach((f, i) =>
    tone(f, { type: 'sine', at: i * 0.09, dur: 0.55, gain: 0.07 }));
}

export function playTick() {
  tone(1180, { type: 'square', dur: 0.05, gain: 0.035 });
}

export function playSceneClear() {
  [523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
    tone(f, { type: 'triangle', at: i * 0.11, dur: 0.7, gain: 0.15 }));
  tone(261.63, { type: 'sine', dur: 1.1, gain: 0.12 });
}

export function playTimeUp() {
  [392, 329.63, 261.63].forEach((f, i) =>
    tone(f, { type: 'triangle', at: i * 0.2, dur: 0.55, gain: 0.14 }));
}

export function playUiClick() {
  tone(740, { type: 'sine', dur: 0.09, gain: 0.06 });
}

// A barely-there warm pad under the hunt; two detuned sines through a slow LFO.
function startAmbient() {
  if (!ctx || ambientNodes) return;
  const gain = ctx.createGain();
  gain.gain.value = 0.016;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 640;
  const oscA = ctx.createOscillator();
  const oscB = ctx.createOscillator();
  oscA.type = 'sine'; oscA.frequency.value = 196;
  oscB.type = 'sine'; oscB.frequency.value = 294.6;
  const lfo = ctx.createOscillator();
  const lfoGain = ctx.createGain();
  lfo.frequency.value = 0.07;
  lfoGain.gain.value = 0.007;
  lfo.connect(lfoGain).connect(gain.gain);
  oscA.connect(filter); oscB.connect(filter);
  filter.connect(gain).connect(master);
  oscA.start(); oscB.start(); lfo.start();
  ambientNodes = { oscA, oscB, lfo, gain };
}
