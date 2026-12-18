// "Trata este vídeo como quieres que te trate el teórico" style videos: one full-bleed realistic photo with a slow zoom
// and TikTok-native text boxes on top. Writes a silent, still <id>.mp4 (no audio track: the sound is added in TikTok) and <id>.png (the same image as a photo).
// Usage: node renderer/manifest.mjs content/long/<id>.json
// Spec: { id, image (path from repo root), focus: [x 0..1, y 0..1], duration, lines: ["text", ...], small?: "text", credit?: "..." }
import { chromium } from 'playwright';
import { readFileSync, mkdirSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const HERE = dirname(fileURLToPath(import.meta.url)), ROOT = join(HERE, '..');
const spec = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const out = join(ROOT, 'out', spec.id); mkdirSync(out, { recursive: true });
const D = spec.duration ?? 9, FPS = 30, [fx, fy] = spec.focus ?? [0.5, 0.5];
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// text overlay: transparent 1080x1920 PNG
const html = `<!doctype html><meta charset="utf-8"><style>
html, body { margin: 0; width: 1080px; height: 1920px; background: transparent; }
.wrap { position: absolute; left: 90px; right: 90px; top: ${spec.top ?? 640}px; display: flex; flex-direction: column; align-items: center; }
.l { font: 700 66px/1.18 Inter; color: #111; background: #fff; padding: 10px 26px 14px; border-radius: 18px; margin: -6px 0; text-align: center;
     box-decoration-break: clone; -webkit-box-decoration-break: clone; }
.s { margin-top: 44px; font: 700 40px/1.3 Inter; color: #fff; text-align: center; text-shadow: 0 2px 10px rgba(0,0,0,.7), 0 0 2px #000; }
.c { position: absolute; left: 0; right: 0; bottom: 330px; text-align: center; font: 600 22px Inter; color: rgba(255,255,255,.6); text-shadow: 0 1px 3px #000; }
</style><div class="wrap">${spec.lines.map(l => `<div class="l">${esc(l)}</div>`).join('')}${spec.small ? `<div class="s">${esc(spec.small)}</div>` : ''}</div>
${spec.credit ? `<div class="c">${esc(spec.credit)}</div>` : ''}`;
const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
await p.setContent(html); await p.evaluate(() => document.fonts.ready);
const txt = join(out, 'text.png'); await p.screenshot({ path: txt, omitBackground: true }); await b.close();

// photo: cover-crop to 1080x1920 around the focus point. Still by default (Julia: "no muevas la imagen");
// "zoom": 0.08 gives the old slow push-in.
const img = resolve(ROOT, spec.image), n = D * FPS, Z = spec.zoom ?? 0;
const vf = [
  Z ? `[0:v]scale=1350:2400:force_original_aspect_ratio=increase,crop=1350:2400:(iw-1350)*${fx}:(ih-2400)*${fy},` +
      `eq=saturation=1.05:contrast=1.03,zoompan=z='1+${Z}*on/${n}':x='(iw-iw/zoom)*${fx}':y='(ih-ih/zoom)*${fy}':d=${n}:s=1080x1920:fps=${FPS}[bg]`
    : `[0:v]scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920:(iw-1080)*${fx}:(ih-1920)*${fy},fps=${FPS}[bg]`,
  `[bg][1:v]overlay=0:0,format=yuv420p[v]`].join(';');
const base = ['-y', '-v', 'error', '-loop', '1', '-i', img, '-loop', '1', '-i', txt];
const enc = ['-map', '[v]', '-t', String(D), '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-r', String(FPS), '-movflags', '+faststart'];
for (const f of ['music.wav', `${spec.id}-mudo.mp4`]) rmSync(join(out, f), { force: true }); // older outputs
execFileSync('ffmpeg', [...base, '-filter_complex', vf, ...enc, '-an', join(out, `${spec.id}.mp4`)]);
// the same frame as a photo (TikTok photo mode / cover)
execFileSync('ffmpeg', ['-y', '-v', 'error', '-ss', '1', '-i', join(out, `${spec.id}.mp4`), '-frames:v', '1', '-q:v', '2', join(out, 'cover.jpg')]);
const still = `[0:v]scale=1080:1920:force_original_aspect_ratio=increase:flags=lanczos,crop=1080:1920:(iw-1080)*${fx}:(ih-1920)*${fy}[bg];[bg][1:v]overlay=0:0,format=rgb24[v]`;
execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', img, '-i', txt, '-filter_complex', still, '-map', '[v]', '-frames:v', '1', join(out, `${spec.id}.png`)]);
console.log('wrote', out);
