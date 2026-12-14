// Tiny synthesized sound: cast whoosh, bobber plip, bite splash, reel clicks, catch chime.
let ctx = null;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  const a = ac(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, a.currentTime);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), a.currentTime + dur);
  g.gain.setValueAtTime(gain, a.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, a.currentTime + dur);
  o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + dur);
}
function noise(dur, gain = 0.1, freq = 900) {
  const a = ac(); if (!a) return;
  const buf = a.createBuffer(1, a.sampleRate * dur, a.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
  const src = a.createBufferSource(); src.buffer = buf;
  const f = a.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = a.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(a.destination); src.start();
}
export const sfx = {
  cast() { noise(0.35, 0.08, 1400); },
  plip() { tone(520, 0.18, 'sine', 0.1, -320); noise(0.12, 0.05, 700); },
  nibble() { tone(760, 0.08, 'sine', 0.05, -200); },
  bite() { noise(0.4, 0.16, 600); tone(220, 0.3, 'triangle', 0.12, 240); },
  reel() { tone(1400 + Math.random() * 300, 0.03, 'square', 0.015); },
  snap() { noise(0.15, 0.18, 2400); tone(180, 0.4, 'sawtooth', 0.08, -120); },
  caught() { [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.11), i * 110)); },
  coin() { tone(1320, 0.12, 'square', 0.05); setTimeout(() => tone(1760, 0.2, 'square', 0.05), 70); },
  buy() { tone(880, 0.15, 'triangle', 0.1); setTimeout(() => tone(1175, 0.25, 'triangle', 0.1), 90); },
};
