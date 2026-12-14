// Soft background music bed, generated in code (no licensing issues): warm pad chords, a gentle
// plucked arpeggio, a round bass and a light shaker. Loops cleanly on the bar.
// synthMusic(totalSeconds, {bpm, seed}) → 16-bit mono WAV buffer at 44.1 kHz.
const SR = 44100;
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
const PROG = [[48, 52, 55, 59], [45, 48, 52, 55], [41, 45, 48, 52], [43, 47, 50, 55]];   // Cmaj7 Am7 Fmaj7 G

export function synthMusic(total, { bpm = 96, seed = 1, drums = false } = {}) {
  const n = Math.ceil(total * SR), out = new Float32Array(n);
  const beat = 60 / bpm, bar = beat * 4;
  let r = seed * 9301 + 49297; const rand = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const add = (t0, dur, f, amp, kind) => {
    const i0 = Math.floor(t0 * SR), len = Math.floor(dur * SR);
    for (let i = 0; i < len && i0 + i < n; i++) {
      const t = i / SR; let v, env;
      if (kind === 'pad') { env = Math.min(1, t / 0.5) * Math.min(1, (dur - t) / 0.6); v = Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(2 * Math.PI * f * 1.003 * t + 1) + 0.25 * Math.sin(2 * Math.PI * f * 2.001 * t); }
      else if (kind === 'pluck') { env = Math.min(1, t / 0.004) * Math.exp(-t * 7); v = Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(4 * Math.PI * f * t) * Math.exp(-t * 12); }
      else { env = Math.min(1, t / 0.01) * Math.exp(-t * 4.5); v = Math.sin(2 * Math.PI * f * t) + 0.2 * Math.sin(4 * Math.PI * f * t); }
      out[i0 + i] += v * env * amp;
    }
  };
  const bars = Math.ceil(total / bar) + 1;
  for (let b = 0; b < bars; b++) {
    const ch = PROG[b % PROG.length], t0 = b * bar;
    for (const k of ch) add(t0, bar + 0.4, midi(k), 0.028, 'pad');
    add(t0, beat * 1.8, midi(ch[0] - 12), 0.11, 'bass'); add(t0 + beat * 2, beat * 1.8, midi(ch[0] - 12), 0.08, 'bass');
    const arp = [0, 2, 1, 3, 2, 1, 3, 2];
    arp.forEach((j, s) => add(t0 + s * beat / 2, beat * 1.5, midi(ch[j] + 24), s % 2 ? 0.035 : 0.05, 'pluck'));
  }
  // shaker on the off-beats
  for (let s = 0; s * beat / 2 < total; s++) if (s % 2) { const i0 = Math.floor(s * beat / 2 * SR); for (let i = 0; i < SR * 0.06 && i0 + i < n; i++) out[i0 + i] += (rand() * 2 - 1) * 0.012 * Math.exp(-i / SR * 60); }
  // gentle one-pole low-pass for warmth
  let y = 0; for (let i = 0; i < n; i++) { y += 0.35 * (out[i] - y); out[i] = y; }
  // optional upbeat kit (kick on every beat, clap on 2 and 4, closed hats on 8ths) for long quiz videos
  if (drums) {
    for (let k = 0; k * beat < total; k++) {
      const i0 = Math.floor(k * beat * SR);
      for (let i = 0; i < SR * 0.25 && i0 + i < n; i++) { const t = i / SR; out[i0 + i] += 0.32 * Math.sin(2 * Math.PI * (50 * t + 70 * (1 - Math.exp(-t * 30)) / 30)) * Math.exp(-t * 14); }
      if (k % 2) for (let i = 0; i < SR * 0.12 && i0 + i < n; i++) { const t = i / SR; out[i0 + i] += 0.09 * (rand() * 2 - 1) * Math.exp(-t * 30); }
      for (const off of [0, 0.5]) { const j0 = Math.floor((k + off) * beat * SR); for (let i = 0; i < SR * 0.03 && j0 + i < n; i++) out[j0 + i] += 0.025 * (rand() * 2 - 1) * Math.exp(-i / SR * 120); }
    }
  }
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(out[i] * 32767))), 44 + i * 2);
  return buf;
}
