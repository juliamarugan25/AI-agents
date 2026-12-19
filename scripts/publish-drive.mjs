#!/usr/bin/env node
// Uploads rendered videos to Google Drive and logs them in the "Tiktok AI Agent" sheet,
// through the Apps Script web app in integrations/google-sheet/Code.gs.
//
//   node scripts/publish-drive.mjs <id|out/<id>> [...] [--out out]
//
// Needs MARCHAS_DRIVE_WEBHOOK (web app URL) and MARCHAS_DRIVE_TOKEN (from setup()).
// Without them it prints a notice and exits 0, so rendering never fails because of Drive.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';

const args = process.argv.slice(2);
const oi = args.indexOf('--out');
const OUT = oi >= 0 ? args[oi + 1] : 'out';
const ids = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--out').map(a => basename(a.replace(/\.json$/, '').replace(/\/$/, '')));
const URL_ = process.env.MARCHAS_DRIVE_WEBHOOK, TOKEN = process.env.MARCHAS_DRIVE_TOKEN;

if (!URL_ || !TOKEN) {
  console.log('Drive/Sheet: MARCHAS_DRIVE_WEBHOOK / MARCHAS_DRIVE_TOKEN not set, skipping upload (see README → Google Drive y Sheet).');
  process.exit(0);
}
if (!ids.length) { console.error('Usage: node scripts/publish-drive.mjs <id>... [--out out]'); process.exit(1); }

// Title for the sheet: spec.title, else the hook/grid text without markup.
function titleOf(spec) {
  if (spec.title) return spec.title;
  const s0 = spec.scenes?.[0] || {};
  const raw = s0.title || (s0.lines || []).map(l => (typeof l === 'string' ? l : l.text)).join(' ') || spec.id;
  return raw.replace(/==|\*\*/g, '').replace(/\s+/g, ' ').trim();
}

// kit.md → {heading, caption, hashtags, pinned_comment}: "## Caption" sections or "**Descripción:**" lines.
function kitFromMd(md) {
  const sec = name => (md.match(new RegExp(`^## ${name}\\s*\\n([\\s\\S]*?)(?=\\n## |$)`, 'm')) || [])[1]?.trim();
  const line = name => (md.match(new RegExp(`^\\*\\*${name}:\\*\\*\\s*(.+)$`, 'm')) || [])[1]?.trim();
  return {
    heading: (md.match(/^# (.+)$/m) || [])[1]?.trim(),
    caption: sec('Caption') || line('Descripción') || '',
    hashtags: (sec('Hashtags') || line('Hashtags') || '').split(/\s+/).filter(Boolean),
    pinned_comment: sec('Pinned comment') || (line('Respuestas') ? 'Respuestas: ' + line('Respuestas') : ''),
  };
}

let failed = 0;
for (const id of ids) {
  const dir = join(OUT, id), mp4 = join(dir, `${id}.mp4`);
  const isCarousel = existsSync(join(dir, 'slides'));   // carousels are photos only, no MP4
  if (!existsSync(mp4) && !isCarousel) { console.error(`✗ ${id}: ${mp4} not found (render it first)`); failed++; continue; }
  // content/videos specs carry spec.kit; content/long specs (no voice, rendered by render-long.yml) keep it in kit.md.
  const sp = [join('content/videos', `${id}.json`), join('content/long', `${id}.json`)].find(existsSync);
  const spec = JSON.parse(readFileSync(sp, 'utf8'));
  if (!spec.kit && existsSync(join(dir, 'kit.md'))) spec.kit = kitFromMd(readFileSync(join(dir, 'kit.md'), 'utf8'));
  spec.title ||= spec.kit?.heading;
  const files = [
    { role: 'video', name: `${id}.mp4`, mimeType: 'video/mp4', path: mp4 },
    { role: 'cover', name: `${id}-portada.jpg`, mimeType: 'image/jpeg', path: join(dir, 'cover.jpg') },
    { role: 'kit', name: `${id}-kit.txt`, mimeType: 'text/plain', path: join(dir, 'kit.md') },
  ].filter(f => existsSync(f.path));
  const sdir = join(dir, 'slides');   // carousels: every slide image too (they land in "Portadas y kits")
  if (existsSync(sdir)) readdirSync(sdir).filter(n => n.endsWith('.png')).sort().forEach(n => files.push({ role: 'slide', name: n, mimeType: 'image/png', path: join(sdir, n) }));
  files.forEach(f => { f.base64 = readFileSync(f.path).toString('base64'); delete f.path; });

  try {
    // Apps Script answers POST with a redirect to the result; fetch follows it.
    const k = spec.kit || {};
    const hashtags = (k.hashtags || []).map(t => (t.startsWith('#') ? t : '#' + t)).join(' ');
    const meta = { caption: k.title || k.caption || '', hashtags, pinned: k.pinned_comment || '', post_time: k.post_time || '' };
    const res = await fetch(URL_, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify({ token: TOKEN, id, title: titleOf(spec), ...meta, files }), redirect: 'follow' });
    const text = await res.text();
    let r; try { r = JSON.parse(text); } catch { throw new Error(`HTTP ${res.status}: ${text.slice(0, 200)}`); }
    if (!r.ok) throw new Error(r.error);
    console.log(`✓ ${id} → Drive ${r.link} (logged in the sheet)`);
  } catch (e) { failed++; console.error(`✗ ${id}: ${e.message}`); }
}
process.exit(failed ? 1 : 0);
