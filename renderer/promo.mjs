// Promo video for the Marchas website: records the real site in a phone-sized browser (scripted
// scrolls and taps), then puts it inside a phone on a 1080x1920 background with caption bubbles
// and an end card with the address. Silent (add a trending sound in TikTok).
//
//   node renderer/promo.mjs content/long/<id>.json
//
// spec.promo = { url, steps: [...], end: {kicker, title, chips, sub} }. Steps run in order:
//   {goto:"/path"} {wait:ms} {scroll:pixels|"selector", ms, by:true for relative} {tap:"selector"|[x,y], wait}
//   {hold:[x,y], ms} (press and keep pressed) {key:"ArrowUp", ms}
//   {cap:{kicker, text, sticker:{text,x,y,rot}}}  caption shown from this moment until the next one
//   {tapCorrect:"button.daily-option"}  taps the right answer (found first in a throwaway browser)
//   {cut:"begin"} ... {cut:"end"}  leave that stretch out (page loads after the first goto are cut automatically)
//   {start:true}  the video starts here (default: after the first goto)
// spec.promo.hide: texts to hide on the site (e.g. a counter that reads 0)
import { chromium } from 'playwright';
import { readFileSync, mkdirSync, rmSync, readdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = resolve(HERE, '..');
const spec = JSON.parse(readFileSync(process.argv[2], 'utf8')), P = spec.promo;
const out = join(ROOT, 'out', spec.id), tmp = join(out, 'tmp');
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true });
const HANDLE = 'marchasteorico', FPS = 30, END = P.end_seconds ?? 3.5;
const VW = 390, VH = 844, SW = 600, SH = Math.round(SW * VH / VW / 2) * 2, SX = 240, SY = 486;   // phone screen on the frame

// ---------- 1. record the site ----------
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: 2, locale: 'es-ES' });
await ctx.addInitScript(HIDE => {
  const hideRe = HIDE.length ? new RegExp(HIDE.join('|')) : null;
  const sweep = () => hideRe && document.querySelectorAll('main p, main span, main div').forEach(e => { if (!e.children.length && hideRe.test(e.textContent)) e.style.visibility = 'hidden'; });
  new MutationObserver(sweep).observe(document, { childList: true, subtree: true, characterData: true });
  const css = '#lovable-badge{display:none!important} html{scroll-behavior:auto!important} .__tap{position:fixed;z-index:2147483647;width:46px;height:46px;margin:-23px 0 0 -23px;border-radius:50%;background:rgba(247,136,47,.45);border:3px solid #F7882F;pointer-events:none;animation:__t .6s ease-out forwards}@keyframes __t{0%{transform:scale(.4);opacity:1}100%{transform:scale(1.6);opacity:0}}';
  const add = () => { if (document.getElementById('__promo')) return; const s = document.createElement('style'); s.id = '__promo'; s.textContent = css; document.head.append(s); };
  document.addEventListener('DOMContentLoaded', add); if (document.head) add();
  window.__tap = (x, y) => { const d = document.createElement('div'); d.className = '__tap'; d.style.left = x + 'px'; d.style.top = y + 'px'; document.body.append(d); setTimeout(() => d.remove(), 700); };
}, P.hide || []);
const page = await ctx.newPage();
if (process.env.PROMO_DEBUG) { page.on('pageerror', e => console.log('PAGEERR', e.message.slice(0, 200))); page.on('console', m => m.type() === 'error' && console.log('ERR', m.text().slice(0, 200))); }
const T0 = Date.now(), now = () => (Date.now() - T0) / 1000;
// sharp capture: CDP screencast frames at device resolution (recordVideo ignores deviceScaleFactor)
const frames = [], cdp = await ctx.newCDPSession(page);
cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
  const file = join(tmp, `f${String(frames.length).padStart(5, '0')}.jpg`);
  writeFileSync(file, Buffer.from(data, 'base64')); frames.push({ file, t: metadata.timestamp * 1000 - T0 });
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
});
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: VW * 2, maxHeight: VH * 2, everyNthFrame: 1 });
let start = null, cutFrom = 0; const caps = [], cuts = [], correctCount = {};
const smooth = (to, ms) => page.evaluate(([to, ms]) => new Promise(r => {
  const from = scrollY, t0 = performance.now(), ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  const f = t => { const k = Math.min(1, (t - t0) / ms); scrollTo(0, from + (to - from) * ease(k)); k < 1 ? requestAnimationFrame(f) : r(); }; requestAnimationFrame(f);
}), [to, ms]);
for (const s of P.steps) {
  if (s.goto) {   // loading is cut out of the video (except before the first page)
    const a = now(); await page.goto(P.url + s.goto, { waitUntil: 'networkidle', timeout: 60000 }); await page.waitForTimeout(s.settle ?? 600);
    if (start === null) start = now(); else cuts.push([a, now()]);
  }
  else if (s.cut === 'begin') cutFrom = now();
  else if (s.cut === 'end') { cuts.push([cutFrom, now()]); }
  else if (s.tapCorrect) {   // find the right answer in a throwaway context, then tap it here
    const q = correctCount[page.url()] = (correctCount[page.url()] ?? -1) + 1;
    const cutA = now(), c2 = await browser.newContext({ viewport: { width: VW, height: VH } }), p2 = await c2.newPage();
    await p2.goto(page.url(), { waitUntil: 'networkidle' }); await p2.waitForTimeout(800);
    let right = '';
    for (let k = 0; k <= q; k++) { await p2.locator(s.tapCorrect).first().click(); await p2.waitForTimeout(400); right = (await p2.locator(s.tapCorrect + '.right').first().innerText()).trim(); if (k < q) { await p2.getByText(s.next || 'Siguiente').first().click(); await p2.waitForTimeout(500); } }
    await c2.close(); cuts.push([cutA, now()]);
    const loc = page.locator(s.tapCorrect, { hasText: right }).first(), bb = await loc.boundingBox();
    await page.evaluate(([x, y]) => window.__tap(x, y), [bb.x + bb.width / 2, bb.y + bb.height / 2]); await page.waitForTimeout(220);
    await loc.click(); await page.waitForTimeout(s.wait ?? 1500);
  }
  else if (s.start) start = now();
  else if (s.cap) caps.push({ at: now(), ...s.cap });
  else if (s.scroll !== undefined) {
    let to = s.scroll;
    if (typeof to === 'string') to = await page.locator(to).first().evaluate((e, off) => e.getBoundingClientRect().top + scrollY - off, s.offset ?? 90);
    else if (s.by) to = await page.evaluate(d => scrollY + d, s.scroll);
    await smooth(to, s.ms ?? 1500);
  } else if (s.tap) {
    let x, y;
    if (Array.isArray(s.tap)) [x, y] = s.tap;
    else { const bb = await page.locator(s.tap).first().boundingBox(); x = bb.x + bb.width / 2; y = bb.y + bb.height / 2; }
    await page.evaluate(([x, y]) => window.__tap(x, y), [x, y]); await page.waitForTimeout(220);
    if (Array.isArray(s.tap)) await page.mouse.click(x, y); else await page.locator(s.tap).first().click();
    await page.waitForTimeout(s.wait ?? 900);
  } else if (s.hold) {
    const [x, y] = s.hold; await page.evaluate(([x, y]) => window.__tap(x, y), [x, y]);
    await page.mouse.move(x, y); await page.mouse.down(); await page.waitForTimeout(s.ms ?? 1500); await page.mouse.up();
  } else if (s.key) { await page.keyboard.down(s.key); await page.waitForTimeout(s.ms ?? 1000); await page.keyboard.up(s.key); }
  else if (s.wait) await page.waitForTimeout(s.wait);
}
await page.waitForTimeout(400);
if (process.env.PROMO_DEBUG) { await page.screenshot({ path: join(out, 'debug-last.png') }); console.log('frames', frames.length, 'last frame at', frames.at(-1)?.t / 1000, 'stop', now()); }
const stop = now();
await cdp.send('Page.stopScreencast').catch(() => {});
await page.close(); await ctx.close(); await browser.close();
start ??= 0;
const cutBefore = t => cuts.reduce((acc, [a, b]) => acc + Math.max(0, Math.min(t, b) - a), 0);
const map = t => Math.max(0, t - start - cutBefore(t));   // real time → video time
const LEN = map(stop);
caps.forEach(c => c.at = map(c.at) + start);   // keep "at - start" = video time below
// frames → concat list with real durations, from `start` to `stop`
const fs = frames.map(f => ({ ...f, t: f.t / 1000 })).sort((a, b) => a.t - b.t);
let i0 = fs.findLastIndex(f => f.t <= start); if (i0 < 0) i0 = 0;
const used = fs.slice(i0).filter(f => f.t < stop);
const lines = used.map((f, i) => { const a = Math.max(f.t, start), b = i + 1 < used.length ? used[i + 1].t : stop; const d = map(b) - map(a); return d > 0.0005 ? `file '${f.file}'\nduration ${d.toFixed(3)}` : null; }).filter(Boolean);
lines.push(`file '${used.at(-1).file}'`);
writeFileSync(join(tmp, 'frames.txt'), lines.join('\n'));

// ---------- 2. layers ----------
const b2 = await chromium.launch(), lp = await b2.newPage({ viewport: { width: 1080, height: 1920 } });
await lp.goto(pathToFileURL(join(HERE, 'promo.html')).href);
const host = P.url.replace(/^https?:\/\//, '').replace(/\/$/, '');
const shot = async (kind, d, file, transparent) => { await lp.evaluate(([k, d]) => show(k, d), [kind, d]); await lp.waitForTimeout(80); await lp.screenshot({ path: join(tmp, file), omitBackground: transparent }); };
await shot('bg', { screen: { x: SX, y: SY, w: SW, h: SH }, url: host, handle: HANDLE }, 'bg.png', false);
for (const [i, c] of caps.entries()) await shot('cap', c, `cap${i}.png`, true);
await shot('end', { ...P.end, url: host, handle: HANDLE }, 'end.png', false);
await lp.setViewportSize({ width: SW, height: SH });
await lp.setContent(`<body style="margin:0;background:#000"><div style="width:${SW}px;height:${SH}px;border-radius:54px;background:#fff"></div></body>`);
await lp.screenshot({ path: join(tmp, 'mask.png') });
await b2.close();

// ---------- 3. compose ----------
const total = LEN + END;
const inputs = ['-loop', '1', '-t', String(total), '-i', join(tmp, 'bg.png'), '-f', 'concat', '-safe', '0', '-i', join(tmp, 'frames.txt'), '-loop', '1', '-t', String(total), '-i', join(tmp, 'mask.png')];
caps.forEach((_, i) => inputs.push('-loop', '1', '-t', String(total), '-i', join(tmp, `cap${i}.png`)));
inputs.push('-loop', '1', '-t', String(total), '-i', join(tmp, 'end.png'));
const f = [`[1:v]fps=${FPS},scale=${SW}:${SH}:flags=lanczos,tpad=stop_mode=clone:stop_duration=${END + 1},trim=duration=${total},setpts=PTS-STARTPTS,format=rgba[scr]`,
  `[2:v]format=gray,scale=${SW}:${SH}[m]`, `[scr][m]alphamerge[scrm]`, `[0:v]fps=${FPS},format=rgba[bg]`, `[bg][scrm]overlay=${SX}:${SY}[v0]`];
let last = 'v0';
caps.forEach((c, i) => {
  const a = Math.max(0, c.at - start), b = i + 1 < caps.length ? caps[i + 1].at - start : LEN;
  // pop in: quick fade
  f.push(`[${3 + i}:v]format=rgba,fade=t=in:st=${a.toFixed(2)}:d=0.18:alpha=1[c${i}]`, `[${last}][c${i}]overlay=0:0:enable='between(t,${a.toFixed(2)},${b.toFixed(2)})'[v${i + 1}]`);
  last = `v${i + 1}`;
});
const ei = 3 + caps.length;
f.push(`[${ei}:v]format=rgba,fade=t=in:st=${LEN.toFixed(2)}:d=0.3:alpha=1[e]`, `[${last}][e]overlay=0:0:enable='gte(t,${LEN.toFixed(2)})',format=yuv420p[v]`);
execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', f.join(';'), '-map', '[v]', '-r', String(FPS), '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', '-t', total.toFixed(2), join(out, `${spec.id}.mp4`)]);
// cover: first caption over the first second of the site
execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '1.2', '-i', join(out, `${spec.id}.mp4`), '-frames:v', '1', '-q:v', '2', join(out, 'cover.jpg')]);
writeFileSync(join(out, 'timing.json'), JSON.stringify({ start, len: LEN, caps: caps.map(c => ({ at: +(c.at - start).toFixed(2), text: c.text })) }, null, 1));
rmSync(tmp, { recursive: true, force: true });
console.log(`  ${spec.id}: ${total.toFixed(1)} s → out/${spec.id}/${spec.id}.mp4`);
