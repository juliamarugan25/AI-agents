// Checks a video spec before rendering. Returns a list of problems (empty = OK).
// Run on its own: node renderer/validate.mjs content/videos/*.json
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const TYPES = ['hook', 'question', 'reveal', 'explain', 'cta'];

export function validate(s) {
  const p = [];
  if (!/^[a-z0-9-]+$/.test(s.id || '')) p.push('id must be lowercase-kebab-case');
  if (!s.format) p.push('format is required');
  if (!Array.isArray(s.scenes) || !s.scenes.length) return [...p, 'scenes must be a non-empty array'];
  if (s.scenes[0].type !== 'hook') p.push('first scene must be a "hook" (the first second decides retention)');
  if (s.scenes.at(-1).type !== 'cta') p.push('last scene must be a "cta" (that is where followers come from)');
  let total = 0, lastQ = null;
  s.scenes.forEach((sc, i) => {
    const at = `scene ${i + 1} (${sc.type})`;
    if (!TYPES.includes(sc.type)) p.push(`${at}: unknown type; use one of ${TYPES.join(', ')}`);
    total += sc.duration ?? 5;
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
  if (total < 12 || total > 75) p.push(`total duration ${total}s is outside 12–75 s`);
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
