// Tiny synthesized sound effects. No audio files, no network: every blip
// is an oscillator the browser makes on the spot. Muted until first input.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.08, slide = 0) {
  if (muted) return;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  play: () => tone(520, 0.12, 'triangle', 0.07, 240),
  hit: () => tone(160, 0.16, 'square', 0.06, -70),
  block: () => tone(300, 0.14, 'sine', 0.08, -60),
  hurt: () => tone(110, 0.22, 'sawtooth', 0.07, -40),
  flipDay: () => { tone(440, 0.18, 'triangle', 0.07); setTimeout(() => tone(660, 0.2, 'triangle', 0.07), 90); },
  flipNight: () => { tone(660, 0.18, 'triangle', 0.07); setTimeout(() => tone(392, 0.24, 'triangle', 0.07), 90); },
  reward: () => { tone(587, 0.16, 'triangle', 0.08); setTimeout(() => tone(880, 0.22, 'triangle', 0.08), 110); },
  click: () => tone(700, 0.06, 'sine', 0.05),
  error: () => tone(180, 0.14, 'square', 0.05),
};
