// Sprout Hollow — tiny sounds from WebAudio oscillators only: no audio files,
// no network, just short blips for plant, water, harvest, coins and errors.

let audioCtx = null;

function ctx() {
  if (audioCtx) return audioCtx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  audioCtx = new AC();
  return audioCtx;
}

/** Play one soft note. Called only from a user gesture or a game action. */
export function blip(state, freq, durMs, type, vol) {
  if (state.muted) return;
  const ac = ctx();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume().catch(() => {});
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(vol ?? 0.08, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + durMs / 1000);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + durMs / 1000);
}

export function soundPlant(state) {
  blip(state, 520, 90, 'sine', 0.07);
  setTimeout(() => blip(state, 660, 90, 'sine', 0.06), 70);
}

export function soundWater(state) {
  blip(state, 880, 60, 'triangle', 0.05);
  setTimeout(() => blip(state, 740, 60, 'triangle', 0.05), 60);
  setTimeout(() => blip(state, 620, 80, 'triangle', 0.05), 120);
}

export function soundHarvest(state) {
  blip(state, 660, 80, 'sine', 0.08);
  setTimeout(() => blip(state, 880, 90, 'sine', 0.08), 80);
  setTimeout(() => blip(state, 1174, 130, 'sine', 0.07), 160);
}

export function soundCoin(state) {
  blip(state, 988, 70, 'square', 0.04);
  setTimeout(() => blip(state, 1319, 120, 'square', 0.035), 70);
}

export function soundError(state) {
  blip(state, 180, 140, 'sawtooth', 0.04);
}

export function soundDay(state) {
  blip(state, 523, 100, 'sine', 0.06);
  setTimeout(() => blip(state, 784, 140, 'sine', 0.06), 110);
}
