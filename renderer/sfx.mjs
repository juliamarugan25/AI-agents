// Synthesises the sound-effect track (ticks, pops, dings…) as a 16-bit mono WAV.
// Everything is generated in code, so there are no audio licensing issues.
const SR = 44100;

const VOICES = {
  tick:   { dur: 0.04, amp: 0.22, fn: (t) => Math.sin(2 * Math.PI * 1900 * t) * Math.exp(-t * 90) },
  pop:    { dur: 0.09, amp: 0.20, fn: (t) => Math.sin(2 * Math.PI * (380 + 5200 * t) * t) * Math.exp(-t * 40) },
  ding:   { dur: 0.80, amp: 0.26, fn: (t) => (Math.sin(2 * Math.PI * 1047 * t) + 0.6 * Math.sin(2 * Math.PI * 1568 * t)) * Math.exp(-t * 5) },
  stamp:  { dur: 0.16, amp: 0.45, fn: (t, r) => (Math.sin(2 * Math.PI * 110 * t) + 0.5 * r()) * Math.exp(-t * 28) },
  check:  { dur: 0.14, amp: 0.20, fn: (t) => Math.sin(2 * Math.PI * (t < 0.06 ? 1320 : 1760) * t) * Math.exp(-t * 22) },
  boing:  { dur: 0.45, amp: 0.22, fn: (t) => Math.sin(2 * Math.PI * (220 + 160 * Math.sin(t * 38) * Math.exp(-t * 6)) * t) * Math.exp(-t * 6) },
  honk:   { dur: 0.40, amp: 0.16, fn: (t) => Math.tanh(3 * (Math.sin(2 * Math.PI * 392 * t) + Math.sin(2 * Math.PI * 494 * t))) * Math.min(1, t * 60) * Math.min(1, (0.4 - t) * 30) },
  tada:   { dur: 1.00, amp: 0.20, fn: (t) => [523, 659, 784, 1047].reduce((s, f, i) => s + (t > i * 0.07 ? Math.sin(2 * Math.PI * f * (t - i * 0.07)) * Math.exp(-(t - i * 0.07) * 3.5) : 0), 0) * 0.5 },
  buzz:   { dur: 0.45, amp: 0.14, fn: (t) => Math.sign(Math.sin(2 * Math.PI * 140 * t)) * Math.exp(-t * 3) },
  skid:   { dur: 0.70, amp: 0.12, noise: true, fn: (t, r) => r() * Math.sin(Math.PI * t / 0.7) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 30 * t)) },
  siren:  { dur: 2.40, amp: 0.10, fn: (t) => Math.sin(2 * Math.PI * (Math.floor(t * 2.5) % 2 ? 960 : 720) * t) * Math.min(1, t * 2) * Math.min(1, (2.4 - t) * 3) },
  slide:  { dur: 0.60, amp: 0.14, fn: (t) => Math.sin(2 * Math.PI * (500 * t + 900 * t * t)) * Math.sin(Math.PI * t / 0.6) },
  thud:   { dur: 0.40, amp: 0.50, fn: (t, r) => (Math.sin(2 * Math.PI * (75 - 45 * t) * t) + 0.35 * r()) * Math.exp(-t * 13) },
  whoosh: { dur: 0.30, amp: 0.10, noise: true, fn: (t, r) => r() * Math.sin(Math.PI * (t / 0.30)) },
};

export function synthSfx(events, total) {
  const n = Math.ceil((total + 1) * SR);
  const buf = new Float32Array(n);
  let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x3fffffff) - 1;
  for (const ev of events) {
    const v = VOICES[ev.kind]; if (!v) continue;
    const start = Math.round(ev.t * SR), len = Math.round(v.dur * SR);
    let lp = 0;
    for (let i = 0; i < len && start + i < n; i++) {
      let s = v.fn(i / SR, rnd);
      if (v.noise) { lp += 0.08 * (s - lp); s = lp * 4; } // soft low-pass for the whoosh
      buf[start + i] += s * v.amp;
    }
  }
  const out = Buffer.alloc(44 + n * 2);
  out.write('RIFF', 0); out.writeUInt32LE(36 + n * 2, 4); out.write('WAVE', 8);
  out.write('fmt ', 12); out.writeUInt32LE(16, 16); out.writeUInt16LE(1, 20); out.writeUInt16LE(1, 22);
  out.writeUInt32LE(SR, 24); out.writeUInt32LE(SR * 2, 28); out.writeUInt16LE(2, 32); out.writeUInt16LE(16, 34);
  out.write('data', 36); out.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) out.writeInt16LE(Math.round(Math.max(-1, Math.min(1, buf[i])) * 32767), 44 + i * 2);
  return out;
}
