#!/usr/bin/env node
// Renders Marchas video specs (content/videos/*.json) to vertical 1080x1920 MP4s.
//
//   node renderer/render.mjs content/videos/pt09.json [more.json ...] [options]
//
// Options:
//   --out DIR      output folder (default: out)
//   --fps N        frames per second (default: 30)
//   --preview      only export stills + contact sheet (fast QA, no MP4)
//   --no-sfx       silent video (add a trending sound inside TikTok instead)
//
// Output per spec, in OUT/<id>/: <id>.mp4, cover.jpg, contact.jpg, kit.md
import { chromium } from 'playwright';
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { dirname, join, resolve, basename } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { validate } from './validate.mjs';
import { synthSfx } from './sfx.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const flag = name => args.includes(name);
const files = args.filter((a, i) => a.endsWith('.json') && !['--out', '--fps'].includes(args[i - 1]));
const OUT = resolve(opt('--out', 'out'));
const FPS = Number(opt('--fps', 30));
const PREVIEW = flag('--preview');
const SFX = !flag('--no-sfx');
const brand = JSON.parse(readFileSync(join(HERE, 'brand.json'), 'utf8'));
if (brand.elevenVoiceId && brand.elevenEnabled !== false && !process.env.ELEVENLABS_VOICE_ID) process.env.ELEVENLABS_VOICE_ID = brand.elevenVoiceId;   // ElevenLabs voice (brand.json)
const signs = Object.fromEntries(JSON.parse(readFileSync(join(HERE, 'signs/es/catalog.json'), 'utf8')).map(x => [x.code, x]));

if (!files.length) { console.error('Usage: node renderer/render.mjs <spec.json>... [--out out] [--preview] [--no-sfx]'); process.exit(1); }

function run(cmd, argv, input) {
  return new Promise((res, rej) => {
    const p = spawn(cmd, argv, { stdio: [input ? 'pipe' : 'ignore', 'ignore', 'pipe'] });
    let err = ''; p.stderr.on('data', d => { err += d; });
    p.on('close', c => (c === 0 ? res() : rej(new Error(`${cmd} exited ${c}\n${err.slice(-2000)}`))));
    if (input) input(p.stdin);
  });
}

async function renderOne(browser, file) {
  const spec = JSON.parse(readFileSync(file, 'utf8'));
  const problems = validate(spec, signs);
  if (problems.length) throw new Error(`${file} is not valid:\n - ${problems.join('\n - ')}`);
  const dir = join(OUT, spec.id); mkdirSync(dir, { recursive: true });
  if (spec.format === 'carrusel') return renderCarousel(browser, spec, dir);
  if (spec.format === 'toon') return renderToon(browser, spec, dir);
  if (spec.format === 'curio') return renderCurio(browser, spec, dir);

  // Cover screen: light template videos open with a cover in Julia's style (tag, 3-line title with
  // the yellow band, icon, stamp, red footer). It is frame 0, so TikTok uses it as the thumbnail.
  if (spec.cover && spec.scenes && spec.format !== 'historia') {
    spec.scenes.unshift({ type: 'hook', instant: true, duration: spec.cover.duration ?? 0.8, ...spec.cover });
  }
  // "historia" videos: AI voice-over first; its timings drive the captions and every beat.
  const story = spec.format === 'historia';
  // template videos (quiz / pregunta trampa) can have a voice-over: scene.say, read by the same TTS
  const voiced = !story && spec.voice && spec.scenes?.some(s => s.say);
  let timings = null;
  if (voiced) {
    const ttsDir = join(dir, 'tts'); mkdirSync(ttsDir, { recursive: true });
    const job = join(ttsDir, 'job.json');
    const dflt = { hook: 3, question: 8, reveal: 6, explain: 7, cta: 4 };
    writeFileSync(job, JSON.stringify({ voice: spec.voice.model || 'azure:es-ES-ElviraNeural', speed: spec.voice.speed ?? 1.1, fallback: spec.voice.fallback,
      beats: spec.scenes.map(s => ({ say: s.say || '', pad: s.type === 'question' ? (s.countdown ?? 5) + 0.6 : 0.35, min: s.duration ?? dflt[s.type] ?? 5 })) }));
    await run('python3', [join(HERE, 'tts.py'), job, ttsDir]);
    timings = JSON.parse(readFileSync(join(ttsDir, 'timings.json'), 'utf8'));
    timings.beats.forEach((b, i) => { spec.scenes[i].duration = +(b.end - b.start).toFixed(3); });   // scenes stretch to fit the voice
    if (existsSync(join(ttsDir, 'VOICE_FALLBACK.txt'))) console.warn(`  ⚠ ${spec.id}: premium voice unavailable, used the free Piper voice instead`);
  }
  if (story) {
    const ttsDir = join(dir, 'tts'); mkdirSync(ttsDir, { recursive: true });
    const job = join(ttsDir, 'job.json');
    writeFileSync(job, JSON.stringify({ voice: spec.voice?.model || 'azure:es-ES-AlvaroNeural', speed: spec.voice?.speed ?? 1.1, beats: spec.beats.map(b => ({ say: b.say, pad: b.pad || 0 })), fallback: spec.voice?.fallback }));
    await run('python3', [join(HERE, 'tts.py'), job, ttsDir]);
    timings = JSON.parse(readFileSync(join(ttsDir, 'timings.json'), 'utf8'));
    if (existsSync(join(ttsDir, 'VOICE_FALLBACK.txt'))) console.warn(`  ⚠ ${spec.id}: premium voice unavailable, used the free Piper voice instead (see ${join(ttsDir, 'VOICE_FALLBACK.txt')})`);
  }

  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('  page error:', e.message));
  await page.goto(pathToFileURL(join(HERE, story ? 'story.html' : 'template.html')).href);
  const info = await page.evaluate(([s, b, g, tm]) => window.build(s, b, g, tm), [spec, brand, signs, timings]);
  const total = info.duration;
  const shot = async (t, path, type = 'jpeg') => {
    await page.evaluate(x => window.seek(x), t);
    return page.screenshot(path ? { path, type, ...(type === 'jpeg' ? { quality: 92 } : {}) } : { type: 'jpeg', quality: 92 });
  };

  // Cover = the hook fully built (TikTok profile grid shows this frame).
  // (for a video that opens on a grid, the cover is the full sheet before any tick)
  const first = info.scenes[0];
  if (story) {   // story covers: the road scene with a big hook title on top
    await page.evaluate(() => window.showCover(true));
    await shot(Math.min(first.end - 0.1, first.start + 1.2), join(dir, 'cover.jpg'));
    await page.evaluate(() => window.showCover(false));
  } else {
      const coverT = first.type === 'grid' ? first.start + 0.9 : first.type === 'question' ? 0.05 : Math.min(first.end - 0.2, first.start + 2.4);
    await shot(coverT, join(dir, 'cover.jpg'));
  }

  // Contact sheet: last settled frame of every scene, for visual QA.
  const stills = [];
  for (const [i, s] of info.scenes.entries()) {
    const p = join(dir, `still-${i + 1}.jpg`); await shot(Math.max(s.start, s.end - 0.25), p); stills.push(p);
  }
  await run('ffmpeg', ['-y', '-loglevel', 'error', ...stills.flatMap(p => ['-i', p]),
    '-filter_complex', `${stills.map((_, i) => `[${i}]scale=360:640[s${i}]`).join(';')};${stills.map((_, i) => `[s${i}]`).join('')}hstack=inputs=${stills.length}`,
    '-q:v', '3', join(dir, 'contact.jpg')]);
  stills.forEach(p => rmSync(p));

  writeFileSync(join(dir, 'kit.md'), kit(spec, total));

  if (!PREVIEW) {
    const frames = Math.round(total * FPS);
    const audio = join(dir, 'sfx.wav');
    if (SFX) writeFileSync(audio, synthSfx(info.sfx, total));
    if (story || voiced) {   // voice + effects (effects lower, so the voice always leads)
      const fx = join(dir, 'fx.wav'); writeFileSync(fx, synthSfx(SFX ? info.sfx : [], total));
      await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(dir, 'tts', 'voice.wav'), '-i', fx, '-filter_complex',
        // voice chain: cut rumble and boxiness, add presence, even out the level
        `[0]highpass=f=80,${timings.engine === 'piper' ? 'agate=threshold=0.04:ratio=6:attack=1:release=25:range=0.05,' : ''}`+'equalizer=f=300:t=q:w=1.2:g=-3,equalizer=f=4500:t=q:w=1.5:g=2.5,acompressor=threshold=0.08:ratio=3:attack=8:release=80:makeup=2,aresample=44100,volume=1.3[v];[1]volume=0.4[f];[v][f]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.89', '-ar', '44100', audio]);
      rmSync(fx);
    }
    const withAudio = SFX || story || voiced;
    const mp4 = join(dir, `${spec.id}.mp4`);
    const t0 = Date.now();
    await run('ffmpeg', ['-y', '-loglevel', 'error',
      '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
      ...(withAudio ? ['-i', audio, '-c:a', 'aac', '-b:a', '160k'] : []),
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS),
      '-movflags', '+faststart', '-t', total.toFixed(3), mp4],
    async stdin => {
      for (let f = 0; f < frames; f++) {
        const buf = await shot(f / FPS);
        if (!stdin.write(buf)) await new Promise(r => stdin.once('drain', r));
        if (f % (FPS * 5) === 0) process.stdout.write(`  ${spec.id}: ${Math.round((f / frames) * 100)}%\r`);
      }
      stdin.end();
    });
    if (withAudio) rmSync(audio);
    console.log(`  ${spec.id}: ${total.toFixed(1)}s video in ${((Date.now() - t0) / 1000).toFixed(0)}s → ${mp4}`);
  } else {
    console.log(`  ${spec.id}: preview (${total.toFixed(1)}s) → ${join(dir, 'contact.jpg')}`);
  }
  await page.close();
}

// Photo carousels: one PNG per slide (TikTok photo mode) + an MP4 slideshow alternative.
async function renderCarousel(browser, spec, dir) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('  page error:', e.message));
  // default = Julia's card template; 'libreta' = notebook look (only if she asks for it)
  await page.goto(pathToFileURL(join(HERE, spec.theme === 'libreta' ? 'slides.html' : spec.theme === 'apuntes' ? 'notes.html' : spec.theme === 'foto' ? 'photoqa.html' : spec.theme === 'pro' ? 'qapro.html' : 'cards.html')).href);
  await page.evaluate(() => document.fonts.ready);
  const { count } = await page.evaluate(([s, b]) => window.setup(s, b), [spec, brand]);
  const sdir = join(dir, 'slides'); rmSync(sdir, { recursive: true, force: true }); mkdirSync(sdir, { recursive: true });
  const pngs = [];
  for (let i = 0; i < count; i++) {
    await page.evaluate(k => window.show(k), i);
    const p = join(sdir, `${spec.id}-${String(i + 1).padStart(2, '0')}.png`); await page.screenshot({ path: p }); pngs.push(p);
  }
  await page.close();
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', pngs[0], '-q:v', '2', join(dir, 'cover.jpg')]);
  await run('ffmpeg', ['-y', '-loglevel', 'error', ...pngs.flatMap(p => ['-i', p]), '-filter_complex',
    `${pngs.map((_, i) => `[${i}]scale=300:533[s${i}]`).join(';')};${pngs.map((_, i) => `[s${i}]`).join('')}hstack=inputs=${pngs.length}`, '-q:v', '3', join(dir, 'contact.jpg')]);
  const per = spec.slide_seconds ?? 3.5, xf = 0.35, total = per * count - xf * (count - 1);
  writeFileSync(join(dir, 'kit.md'), kit(spec, total) + `\n## Carrusel (modo foto)\nSube en este orden las ${count} imágenes (modo foto de TikTok): ${spec.id}-01.png … ${spec.id}-${String(count).padStart(2, '0')}.png.\n`);
  // Julia wants the separate photos, not a video: the slideshow MP4 is only made if the spec asks for it
  if (PREVIEW || !spec.slideshow) { console.log(`  ${spec.id}: ${count} slides → ${sdir}`); return; }
  // slideshow: slide-left transitions + a soft whoosh on each change
  const audio = join(dir, 'sfx.wav');
  writeFileSync(audio, synthSfx(Array.from({ length: count - 1 }, (_, i) => ({ t: (i + 1) * (per - xf), kind: 'whoosh' })), total));
  let chain = '', last = '0:v';
  for (let i = 1; i < count; i++) { const out = i === count - 1 ? 'v' : `x${i}`; chain += `[${last}][${i}:v]xfade=transition=slideleft:duration=${xf}:offset=${(i * (per - xf)).toFixed(3)}[${out}];`; last = out; }
  const mp4 = join(dir, `${spec.id}.mp4`);
  await run('ffmpeg', ['-y', '-loglevel', 'error', ...pngs.flatMap(p => ['-loop', '1', '-t', String(per), '-framerate', String(FPS), '-i', p]), '-i', audio,
    '-filter_complex', chain.slice(0, -1), '-map', '[v]', '-map', `${count}:a`, '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS),
    '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', '-t', total.toFixed(3), mp4]);
  rmSync(audio);
  console.log(`  ${spec.id}: ${count} slides + ${total.toFixed(1)}s slideshow → ${dir}`);
}

// «Curiosidades»: 2.5D explainer (curio.html + curio/<pack>.js) driven by the voice-over timings.
async function renderCurio(browser, spec, dir) {
  const ttsDir = join(dir, 'tts'); mkdirSync(ttsDir, { recursive: true });
  const job = join(ttsDir, 'job.json');
  writeFileSync(job, JSON.stringify({ voice: spec.voice.model, speed: spec.voice.speed ?? 1.1, fallback: spec.voice.fallback || 'es_ES-sharvard-medium#1',
    beats: spec.beats.map(b => ({ say: b.say, pad: b.pad ?? 0.12 })) }));
  await run('python3', [join(HERE, 'tts.py'), job, ttsDir]);
  const timings = JSON.parse(readFileSync(join(ttsDir, 'timings.json'), 'utf8'));
  console.log(`  ${spec.id}: voice ${timings.engine} ${timings.duration}s`);
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on('pageerror', e => console.error('  page error:', e.message)); page.on('console', m => m.type() === 'warning' && console.warn('  ' + m.text()));
  await page.goto(pathToFileURL(join(HERE, 'curio.html')).href);
  const info = await page.evaluate(([s, b, tm]) => window.build(s, b, tm), [spec, brand, timings]);
  const total = info.duration + (spec.tail ?? 0.25);
  const shot = async (t, path) => { await page.evaluate(x => window.seek(x), t); return page.screenshot(path ? { path, type: 'jpeg', quality: 92 } : { type: 'jpeg', quality: 92 }); };
  await shot(spec.coverAt ?? 2.2, join(dir, 'cover.jpg'));
  const stills = [];
  for (const [i, g] of info.groups.entries()) { const p = join(dir, `still-${i + 1}.jpg`); await shot(Math.min(g.end - 0.3, g.start + (g.end - g.start) * 0.7), p); stills.push(p); }
  await run('ffmpeg', ['-y', '-loglevel', 'error', ...stills.flatMap(p => ['-i', p]), '-filter_complex',
    `${stills.map((_, i) => `[${i}]scale=216:384[s${i}]`).join(';')};${stills.map((_, i) => `[s${i}]`).join('')}hstack=inputs=${stills.length}`, '-q:v', '3', join(dir, 'contact.jpg')]);
  stills.forEach(p => rmSync(p));
  writeFileSync(join(dir, 'kit.md'), kit(spec, total));
  if (PREVIEW) { console.log(`  ${spec.id}: preview (${total.toFixed(1)}s) → ${join(dir, 'contact.jpg')}`); await page.close(); return; }
  // audio: voice up front, generated music bed ducked under it, effects on the cues
  const { synthMusic } = await import('./music.mjs');
  const fx = join(dir, 'fx.wav'), mus = join(dir, 'music.wav'), audio = join(dir, 'mix.wav');
  writeFileSync(fx, synthSfx(SFX ? info.sfx : [], total)); writeFileSync(mus, synthMusic(total, { bpm: spec.music?.bpm ?? 96 }));
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(ttsDir, 'voice.wav'), '-i', mus, '-i', fx, '-filter_complex',
    `[0]highpass=f=80,${timings.engine === 'piper' ? 'agate=threshold=0.04:ratio=6:attack=1:release=25:range=0.05,' : ''}equalizer=f=300:t=q:w=1.2:g=-3,equalizer=f=4500:t=q:w=1.5:g=2.5,acompressor=threshold=0.08:ratio=3:attack=8:release=80:makeup=2,aresample=44100,volume=1.3,asplit=2[v][sc];` +
    `[1]volume=${spec.music?.volume ?? 0.55}[m0];[m0][sc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=300[m];[2]volume=0.45[f];` +
    `[v][m][f]amix=inputs=3:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.89`, '-ar', '44100', audio]);
  rmSync(fx); rmSync(mus);
  const mp4 = join(dir, `${spec.id}.mp4`), frames = Math.round(total * FPS), t0 = Date.now();
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', audio, '-c:a', 'aac', '-b:a', '160k',
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', '-t', total.toFixed(3), mp4],
  async stdin => {
    for (let f = 0; f < frames; f++) {
      const buf = await shot(f / FPS);
      if (!stdin.write(buf)) await new Promise(r => stdin.once('drain', r));
      if (f % (FPS * 5) === 0) process.stdout.write(`  ${spec.id}: ${Math.round((f / frames) * 100)}%\r`);
    }
    stdin.end();
  });
  rmSync(audio);
  console.log(`  ${spec.id}: ${total.toFixed(1)}s curio in ${((Date.now() - t0) / 1000).toFixed(0)}s → ${mp4}`);
  await page.close();
}

// «Marchas Toons»: cartoon episode (toon.html) opened by Julia's cover screen (template.html).
async function renderToon(browser, spec, dir) {
  const newPage = async file => { const p = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 }); p.on('pageerror', e => console.error('  page error:', e.message)); await p.goto(pathToFileURL(join(HERE, file)).href); return p; };
  // voice-over (optional): one beat per shot = its "vo" line (voice only) or its "say" card; shots stretch to fit
  let timings = null;
  if (spec.voice) {
    const ttsDir = join(dir, 'tts'); mkdirSync(ttsDir, { recursive: true });
    const job = join(ttsDir, 'job.json');
    writeFileSync(job, JSON.stringify({ voice: spec.voice.model, speed: spec.voice.speed ?? 1.05, fallback: spec.voice.fallback || 'es_ES-sharvard-medium#1',
      beats: spec.shots.map(sh => ({ say: sh.vo ?? sh.say ?? '', pad: sh.quiz ? (sh.quiz.countdown ?? 5) + 0.6 : 0.3, min: sh.dur })) }));
    await run('python3', [join(HERE, 'tts.py'), job, ttsDir]);
    timings = JSON.parse(readFileSync(join(ttsDir, 'timings.json'), 'utf8'));
    timings.beats.forEach((b, i) => { spec.shots[i].dur = +(b.end - b.start).toFixed(3); });
    if (existsSync(join(ttsDir, 'VOICE_FALLBACK.txt'))) console.warn(`  ⚠ ${spec.id}: premium voice unavailable, used the free Piper voice instead`);
    else console.log(`  ${spec.id}: voice ${timings.engine} ${timings.duration}s`);
  }
  const toon = await newPage('toon.html');
  const info = await toon.evaluate(([s, b, g, tm]) => window.build(s, b, g, tm), [spec, brand, signs, timings]);
  let cover = null, C = 0;
  if (spec.cover?.scene != null) {   // scene cover: a frozen frame of the episode with a big hook on top
    cover = await newPage('toon.html'); C = spec.cover.duration ?? 1.0;
    await cover.evaluate(([s, b, g, tm]) => window.build(s, b, g, tm), [spec, brand, signs, timings]);
    await cover.evaluate(cv => { window.__cv = cv; window.seek = () => window.coverAt(window.__cv); }, spec.cover);
  } else if (spec.cover) {
    cover = await newPage('template.html'); C = spec.cover.duration ?? 1.0;
    await cover.evaluate(([s, b, g]) => window.build(s, b, g), [{ id: spec.id, theme: 'light', header: spec.header, scenes: [{ type: 'hook', instant: true, ...spec.cover, duration: C }] }, brand, signs]);
  }
  const total = C + info.duration;
  const shot = async (t, path) => {
    const pg = t < C ? cover : toon; await pg.evaluate(x => window.seek(x), t < C ? t : t - C);
    return pg.screenshot(path ? { path, type: 'jpeg', quality: 92 } : { type: 'jpeg', quality: 92 });
  };
  await shot(cover ? 0.4 : spec.hook ? 1.2 : 0.6, join(dir, 'cover.jpg'));
  const stills = [];
  const marks = [...(cover ? [C - 0.2] : []), ...info.scenes.map(s => C + Math.max(s.start + 0.5, s.end - 0.5))];
  for (const [i, t] of marks.entries()) { const p = join(dir, `still-${i + 1}.jpg`); await shot(t, p); stills.push(p); }
  await run('ffmpeg', ['-y', '-loglevel', 'error', ...stills.flatMap(p => ['-i', p]), '-filter_complex',
    `${stills.map((_, i) => `[${i}]scale=270:480[s${i}]`).join(';')};${stills.map((_, i) => `[s${i}]`).join('')}hstack=inputs=${stills.length}`, '-q:v', '3', join(dir, 'contact.jpg')]);
  stills.forEach(p => rmSync(p));
  writeFileSync(join(dir, 'kit.md'), kit(spec, total));
  if (PREVIEW) { console.log(`  ${spec.id}: preview (${total.toFixed(1)}s) → ${join(dir, 'contact.jpg')}`); await toon.close(); return; }
  const audio = join(dir, 'sfx.wav');
  const fxEvents = SFX ? [...(cover ? [{ t: 0.05, kind: 'stamp' }] : []), ...info.sfx.map(e => ({ ...e, t: e.t + C }))] : [];
  if (timings) {   // voice (delayed by the cover) leads, effects underneath
    const fx = join(dir, 'fx.wav'); writeFileSync(fx, synthSfx(fxEvents, total));
    const ms = Math.round(C * 1000);
    await run('ffmpeg', ['-y', '-loglevel', 'error', '-i', join(dir, 'tts', 'voice.wav'), '-i', fx, '-filter_complex',
      `[0]adelay=${ms}|${ms},highpass=f=80,${timings.engine === 'piper' ? 'agate=threshold=0.04:ratio=6:attack=1:release=25:range=0.05,' : ''}equalizer=f=300:t=q:w=1.2:g=-3,equalizer=f=4500:t=q:w=1.5:g=2.5,acompressor=threshold=0.08:ratio=3:attack=8:release=80:makeup=2,aresample=44100,volume=1.3[v];[1]volume=0.4[f];[v][f]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.89`, '-ar', '44100', audio]);
    rmSync(fx);
  } else if (SFX) writeFileSync(audio, synthSfx(fxEvents, total));
  const mp4 = join(dir, `${spec.id}.mp4`), frames = Math.round(total * FPS), t0 = Date.now();
  await run('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    ...(SFX || timings ? ['-i', audio, '-c:a', 'aac', '-b:a', '160k'] : []),
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', '-t', total.toFixed(3), mp4],
  async stdin => {
    for (let f = 0; f < frames; f++) {
      const buf = await shot(f / FPS);
      if (!stdin.write(buf)) await new Promise(r => stdin.once('drain', r));
      if (f % (FPS * 5) === 0) process.stdout.write(`  ${spec.id}: ${Math.round((f / frames) * 100)}%\r`);
    }
    stdin.end();
  });
  if (SFX || timings) rmSync(audio);
  console.log(`  ${spec.id}: ${total.toFixed(1)}s toon in ${((Date.now() - t0) / 1000).toFixed(0)}s → ${mp4}`);
  await toon.close(); if (cover) await cover.close();
}

function kit(spec, total) {
  const k = spec.kit || {};
  const tags = (k.hashtags || []).map(t => (t.startsWith('#') ? t : '#' + t)).join(' ');
  return `# ${spec.id} — kit de publicación

**Formato:** ${spec.format} · **Duración:** ${total.toFixed(1)} s · **Publicar:** ${k.post_time || 'mar–jue 19:00–21:00 o domingo tarde'}

## Descripción (copiar y pegar)
${[k.title, k.caption].filter(Boolean).join('\n\n')}

${tags}

## Comentario fijado
${k.pinned_comment || ''}

## Texto de portada
${k.cover_text || '(la portada es el primer gancho: cover.jpg)'}

## Sonido
${k.sound || 'Añade un sonido en tendencia desde TikTok al 5–10 % de volumen; los efectos del vídeo ya marcan el ritmo.'}

## Fuentes verificadas
${(spec.sources || []).map(s => `- ${s.claim} → ${s.ref}${s.url ? ` (${s.url})` : ''}${s.checked ? ` · comprobado ${s.checked}` : ''}`).join('\n')}
`;
}

const browser = await chromium.launch();
let failed = 0;
for (const f of files) {
  try { console.log(`Rendering ${basename(f)}`); await renderOne(browser, f); }
  catch (e) { failed++; console.error(`✗ ${f}\n${e.message}`); }
}
await browser.close();
process.exit(failed ? 1 : 0);
