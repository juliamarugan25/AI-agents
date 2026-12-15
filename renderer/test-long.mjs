// Long test video, no voice: horizontal 1920x1080 (test16x9.html) or, with spec.layout = "card",
// the vertical 1080x1920 "test con fotos" card (quizcard.html): one screenshot per state, joined with ffmpeg,
// plus a music bed and ticks/dings. Usage: node renderer/test-long.mjs content/long/<id>.json [--preview N]
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { synthMusic } from './music.mjs';
import { synthSfx } from './sfx.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const spec = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const pi = process.argv.indexOf('--preview');
const limit = pi > 0 ? Number(process.argv[pi + 1] || 3) : Infinity;
const T = spec.timing;
const out = join(HERE, '..', 'out', spec.id), fr = join(out, 'frames');
rmSync(fr, { recursive: true, force: true }); mkdirSync(fr, { recursive: true });

// timeline: [state, seconds]
const tl = [[{ kind: 'intro' }, T.intro]];
const nq = Math.min(spec.questions.length, limit);
for (let i = 0; i < nq; i++) {
  tl.push([{ kind: 'q', i, n: 3 }, T.read], [{ kind: 'q', i, n: 2 }, T.tick], [{ kind: 'q', i, n: 1 }, T.tick], [{ kind: 'reveal', i }, T.reveal]);
  if ((i + 1) % T.every === 0 && i + 1 < nq) tl.push([{ kind: 'check', at: i + 1 }, T.check]);
}
tl.push([{ kind: 'outro' }, T.outro]);

const browser = await chromium.launch();
const CARD = spec.layout === 'card';
const page = await browser.newPage({ viewport: CARD ? { width: 1080, height: 1920 } : { width: 1920, height: 1080 } });
page.on('pageerror', e => console.error('page error:', e.message));
await page.goto(pathToFileURL(join(HERE, CARD ? 'quizcard.html' : 'test16x9.html')).href);
await page.evaluate(s => window.setup(s), spec);
await page.evaluate(() => document.fonts.ready);
const list = []; const ev = []; let t = 0;
for (let k = 0; k < tl.length; k++) {
  const [st, d] = tl[k];
  await page.evaluate(s => window.state(s), st);
  if (st.kind === 'q' || st.kind === 'reveal') await page.waitForFunction(() => [...document.images].every(i => i.complete));
  const p = join(fr, `f${String(k).padStart(4, '0')}.png`);
  await page.screenshot({ path: p });
  list.push(`file '${p}'\nduration ${d}`);
  if (st.kind === 'q') ev.push({ t, kind: st.n === 3 ? 'pop' : 'tick' }, ...(st.n === 3 ? [{ t: t + 2, kind: 'tick' }] : []));
  if (st.kind === 'reveal') ev.push({ t, kind: 'ding' });
  if (st.kind === 'check' || st.kind === 'intro') ev.push({ t, kind: 'stamp' });
  if (st.kind === 'outro') ev.push({ t, kind: 'tada' });
  t += d;
}
await browser.close();
list.push(`file '${join(fr, `f${String(tl.length - 1).padStart(4, '0')}.png`)}'`); // concat demuxer needs the last file twice
writeFileSync(join(out, 'frames.txt'), list.join('\n') + '\n');
writeFileSync(join(out, 'music.wav'), synthMusic(t, { bpm: 112, drums: true }));
writeFileSync(join(out, 'fx.wav'), synthSfx(ev, t));
const mp4 = join(out, `${spec.id}${limit < Infinity ? '-preview' : ''}.mp4`);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(out, 'frames.txt'), '-i', join(out, 'music.wav'), '-i', join(out, 'fx.wav'),
  '-filter_complex', '[1]volume=1.0[m];[2]volume=0.7[f];[m][f]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5[a]', '-map', '0:v', '-map', '[a]',
  '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-tune', 'stillimage', '-c:a', 'aac', '-b:a', '160k',
  '-movflags', '+faststart', '-t', t.toFixed(2), mp4]);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(fr, 'f0000.png'), '-q:v', '2', join(out, 'cover.jpg')]);
console.log(`${spec.id}: ${nq} questions, ${t.toFixed(1)} s → ${mp4}`);
