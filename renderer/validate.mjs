// Checks a video spec before rendering. Returns a list of problems (empty = OK).
// Run on its own: node renderer/validate.mjs content/videos/*.json
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const loadSigns = () => Object.fromEntries(JSON.parse(readFileSync(join(HERE, 'signs/es/catalog.json'), 'utf8')).map(x => [x.code, x]));

const TYPES = ['hook', 'question', 'reveal', 'explain', 'grid', 'cta'];

export function validate(s, signs = loadSigns()) {
  const p = [];
  if (!/^[a-z0-9-]+$/.test(s.id || '')) p.push('id must be lowercase-kebab-case');
  if (!s.format) p.push('format is required');
  if (!Array.isArray(s.scenes) || !s.scenes.length) return [...p, 'scenes must be a non-empty array'];
  const s0 = s.scenes[0];
  if (s0.type !== 'hook' && !(s0.type === 'grid' && s0.title)) p.push('first scene must be a "hook", or a "grid" with a "title" (the first second decides retention)');
  if (s.scenes.at(-1).type !== 'cta') p.push('last scene must be a "cta" (that is where followers come from)');
  let total = 0, lastQ = null;
  s.scenes.forEach((sc, i) => {
    const at = `scene ${i + 1} (${sc.type})`;
    if (!TYPES.includes(sc.type)) p.push(`${at}: unknown type; use one of ${TYPES.join(', ')}`);
    total += sc.duration ?? (sc.type === 'grid' ? (sc.intro ?? 1.2) + (sc.items || []).length * (sc.per_item ?? 2.4) + 1.2 : 5);
    const signRefs = [sc.icon, ...(sc.type === 'grid' ? (sc.items || []).map(x => 'sign:' + (typeof x === 'string' ? x : x.sign)) : [])];
    for (const r of signRefs) if (typeof r === 'string' && r.startsWith('sign:') && !signs[r.slice(5)]) p.push(`${at}: unknown sign ${r.slice(5)} (see renderer/signs/es/catalog.json)`);
    if (sc.type === 'grid') {
      const n = (sc.items || []).length;
      if (n < 4 || n > 30) p.push(`${at}: grid needs 4–30 items`);
      if ((sc.per_item ?? 2.4) < 1.2) p.push(`${at}: per_item < 1.2 s is too fast to read`);
    }
    if (sc.type === 'hook' && (!sc.lines || !sc.lines.length)) p.push(`${at}: needs "lines"`);
    if (sc.type === 'question') {
      if (!sc.text) p.push(`${at}: needs "text"`);
      if (!Array.isArray(sc.options) || sc.options.length < 2 || sc.options.length > 4) p.push(`${at}: needs 2–4 "options"`);
      if ((sc.duration ?? 8) < (sc.countdown ?? 5) + 2) p.push(`${at}: duration must be ≥ countdown + 2 s so people can read`);
      lastQ = sc;
    }
    if (sc.type === 'reveal') {
      const opts = sc.options || lastQ?.options;
      if (!opts) p.push(`${at}: no options (put a question scene before it)`);
      else if (!Number.isInteger(sc.correct) || sc.correct < 0 || sc.correct >= opts.length) p.push(`${at}: "correct" must be the 0-based index of the right option`);
      if (!sc.explain) p.push(`${at}: needs "explain" — never reveal without the why`);
    }
    if (sc.type === 'explain' && !(sc.items || sc.bullets)?.length) p.push(`${at}: needs "items"`);
    if (sc.type === 'explain' && (sc.items || []).length > 6) p.push(`${at}: max 6 items per screen; split it`);
  });
  const maxLen = s.scenes.some(x => x.type === 'grid') ? 95 : 75;
  if (total < 12 || total > maxLen) p.push(`total duration ${total.toFixed(1)}s is outside 12–${maxLen} s`);
  if (!Array.isArray(s.sources) || !s.sources.length) p.push('sources: list at least one official source (BOE/DGT) for the rule shown');
  else s.sources.forEach((x, i) => { if (!x.claim || !x.ref) p.push(`sources[${i}] needs "claim" and "ref"`); });
  if (!s.kit?.caption) p.push('kit.caption is required');
  if (!s.kit?.hashtags?.length) p.push('kit.hashtags is required');
  return p;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  let bad = 0;
  for (const f of process.argv.slice(2)) {
    const probs = validate(JSON.parse(readFileSync(f, 'utf8')));
    if (probs.length) { bad++; console.log(`✗ ${f}\n - ${probs.join('\n - ')}`); } else console.log(`✓ ${f}`);
  }
  process.exit(bad ? 1 : 0);
}
