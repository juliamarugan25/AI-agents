// Checks a video spec before rendering. Returns a list of problems (empty = OK).
// Run on its own: node renderer/validate.mjs content/videos/*.json
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const loadSigns = () => Object.fromEntries(JSON.parse(readFileSync(join(HERE, 'signs/es/catalog.json'), 'utf8')).map(x => [x.code, x]));

const TYPES = ['hook', 'question', 'reveal', 'explain', 'grid', 'page', 'cta'];

function validateStory(s, signs) {
  const p = [];
  if (!/^[a-z0-9-]+$/.test(s.id || '')) p.push('id must be lowercase-kebab-case');
  if (!Array.isArray(s.beats) || s.beats.length < 4) return [...p, 'beats: at least 4'];
  const OV = ['multa', 'ley', 'meter', 'gauge', 'sign', 'emoji', 'stamp', 'text', 'pause', 'share', 'logro', 'notif', 'quiz', 'answer', 'streak', 'countdown', 'glare'];
  s.beats.forEach((b, i) => {
    const at = `beat ${i + 1}`;
    if (!b.say || b.say.length < 3) p.push(`${at}: needs "say" (the voice line)`);
    if (b.say && b.say.split(/\s+/).length > 32) p.push(`${at}: say ≤ 32 words; split into two beats`);
    (b.overlays || []).forEach(o => {
      if (!OV.includes(o.type)) p.push(`${at}: unknown overlay ${o.type}; use ${OV.join(', ')}`);
      if (o.type === 'sign' && !signs[o.sign]) p.push(`${at}: unknown sign ${o.sign}`);
      if ((o.type === 'quiz' || o.type === 'answer') && (!Array.isArray(o.options) || o.options.length < 2 || o.options.length > 3)) p.push(`${at}: ${o.type} needs 2–3 options`);
      if (o.type === 'answer' && !Number.isInteger(o.correct)) p.push(`${at}: answer needs "correct" (0-based)`);
      if (o.type === 'quiz' && (b.pad ?? 0) < (o.countdown ?? 3)) p.push(`${at}: give the quiz beat "pad" ≥ countdown so the countdown runs in silence`);
    });
  });
  const words = s.beats.reduce((n, b) => n + (b.say || '').split(/\s+/).length, 0);
  if (words < 40 || words > 200) p.push(`total ${words} words; aim for 80–170 (≈ 25–60 s of voice)`);
  if (!s.cover?.text && s.scene !== 'cruce') p.push('cover.text is required (big hook on the profile grid)');
  if (s.scene === 'cruce') { const ns = (s.cruce?.cars || []).map(c => c.n); s.beats.forEach((b, i) => (b.move || []).forEach(n => { if (!ns.includes(n)) p.push(`beat ${i + 1}: move ${n} is not a car`); })); Object.values(s.cruce?.signs || {}).forEach(c => { if (!signs[c]) p.push(`cruce: unknown sign ${c}`); }); }
  if (s.scene !== 'cruce' && !s.beats.some(b => (b.overlays || []).some(o => o.type === 'pause' || o.type === 'share')))   // short junction quizzes end on «comenta» p.push('add a "pause" (follow) or "share" overlay: that is where followers come from');
  if (!Array.isArray(s.sources) || !s.sources.length) p.push('sources: list at least one official source (BOE/DGT)');
  if (!s.kit?.title) p.push('kit.title is required (TikTok description, also goes to the sheet)');
  if (!s.kit?.hashtags?.length) p.push('kit.hashtags is required');
  return p;
}

function validateCarousel(s, signs) {
  const p = [];
  if (!/^[a-z0-9-]+$/.test(s.id || '')) p.push('id must be lowercase-kebab-case');
  if (!Array.isArray(s.slides) || s.slides.length < 3 || s.slides.length > 15) return [...p, 'slides: 3–15 (the sweet spot is 6–9; summaries can use up to 15)'];
  s.slides.forEach((sl, i) => {
    if (!sl.title && !sl.items && !sl.quiz && !sl.lines && !sl.box && !sl.q && !sl.end && !sl.msgs && !sl.cover) p.push(`slide ${i + 1}: needs lines, a box, items, a quiz, q or msgs`);
    [...(sl.items || []).map(x => x.sign), ...(sl.doodles || []).map(x => x.sign), ...(/^sign:/.test(sl.icon || '') ? [sl.icon.slice(5)] : [])].filter(Boolean).forEach(c => { if (!signs[c]) p.push(`slide ${i + 1}: unknown sign ${c}`); });
    if ((sl.items || []).length > 6) p.push(`slide ${i + 1}: max 6 items, split it`);
  });
  if (!Array.isArray(s.sources) || !s.sources.length) p.push('sources: list at least one official source (BOE/DGT)');
  if (!s.kit?.title) p.push('kit.title is required');
  if (!s.kit?.hashtags?.length) p.push('kit.hashtags is required');
  return p;
}

function validateToon(s) {
  const p = [];
  if (!/^[a-z0-9-]+$/.test(s.id || '')) p.push('id must be lowercase-kebab-case');
  if (!s.cover?.lines?.length && !s.hook?.ask) p.push('needs a hook ({shout, ask}) over the first shot, or a cover screen');
  if (s.hook && s.cover) p.push('use either hook or cover, not both (Julia removed the cover screens on 2026-12-05)');
  if (!Array.isArray(s.shots) || s.shots.length < 4) return [...p, 'shots: at least 4'];
  const cast = s.cast || {};
  s.shots.forEach((sh, i) => {
    const at = `shot ${i + 1}`;
    if (!(sh.dur > 0)) p.push(`${at}: needs "dur" (seconds)`);
    if (!['map', 'face', 'burst', 'title', 'board'].includes(sh.view)) p.push(`${at}: view must be map, face, burst, title or board`);
    if (s.style === 'pro' && sh.view === 'face') p.push(`${at}: style "pro" has no face close-ups; use a title or board shot`);
    if (sh.view === 'title' && !sh.title?.text) p.push(`${at}: a title shot needs title.text`);
    if (sh.list && !(sh.list.items?.length >= 1 && sh.list.items.length <= 6)) p.push(`${at}: list needs 1–6 items`);
    if (sh.view === 'map' && !['autovia', 'rotonda', 'carretera', 'tunel', 'parking'].includes(sh.map)) p.push(`${at}: map must be autovia, rotonda, carretera, tunel or parking`);
    (sh.actors || []).forEach(a => { if (!cast[a.id]) p.push(`${at}: actor ${a.id} is not in "cast"`); });
    if (sh.face && !cast[sh.face.id]) p.push(`${at}: face ${sh.face.id} is not in "cast"`);
    (sh.bubbles || []).forEach(b => { if (b.who && b.who !== 'face' && !(sh.actors || []).some(a => a.id === b.who)) p.push(`${at}: bubble speaker ${b.who} is not on screen`); if ((b.text || '').split(/\s+/).length > 12) p.push(`${at}: bubble ≤ 12 words`); });
    if (sh.say && sh.say.split(/\s+/).length > 22) p.push(`${at}: "say" ≤ 22 words (it must be read in the shot)`);
    if (sh.vo && sh.vo.split(/\s+/).length > 45) p.push(`${at}: "vo" ≤ 45 words`);
    if (!s.voice && sh.say && sh.say.split(/\s+/).length / 3.2 > sh.dur + 0.5) p.push(`${at}: "say" is too long for ${sh.dur}s (≈ 3 words/s)`);
    if (sh.quiz && (sh.quiz.options?.length < 2 || sh.quiz.options?.length > 3)) p.push(`${at}: quiz needs 2–3 options`);
    if (sh.quiz && sh.dur < (sh.quiz.countdown ?? 5) + 1.5) p.push(`${at}: quiz shot must last ≥ countdown + 1.5 s`);
    if (sh.reveal && (!Number.isInteger(sh.reveal.correct) || !sh.reveal.explain)) p.push(`${at}: reveal needs "correct" and "explain"`);
  });
  if (!s.shots.some(x => x.quiz)) p.push('add a quiz shot: comments are the engagement engine');
  if (!s.shots.at(-1).cta) p.push('last shot must be the cta');
  const total = s.shots.reduce((n, x) => n + (x.dur || 0), 0);
  if (total < 15 || total > 60) p.push(`total ${total.toFixed(1)} s; aim for 25–45 s`);
  if (!Array.isArray(s.sources) || !s.sources.length) p.push('sources: list at least one official source (BOE/DGT)');
  if (!s.kit?.title) p.push('kit.title is required');
  if (!s.kit?.hashtags?.length) p.push('kit.hashtags is required');
  return p;
}

// «Curiosidades»: beats of voice-over, each drawn by a scene of the pack (renderer/curio/<pack>.js).
function validateCurio(s) {
  const p = [];
  if (!/^[a-z0-9-]+$/.test(s.id || '')) p.push('id must be lowercase-kebab-case');
  if (!/^[a-z0-9-]+$/.test(s.pack || '') || !existsSync(new URL(`./curio/${s.pack}.js`, import.meta.url))) p.push(`pack: renderer/curio/${s.pack}.js not found`);
  (s.uses || []).forEach(u => { if (!existsSync(new URL(`./curio/${u}.js`, import.meta.url))) p.push(`uses: renderer/curio/${u}.js not found`); });
  if (!s.voice?.model) p.push('voice.model is required (Piper model or eleven:<voiceId>)');
  if (!Array.isArray(s.beats) || s.beats.length < 3) return [...p, 'beats: at least 3'];
  const kinds = ['tick', 'pop', 'ding', 'stamp', 'check', 'boing', 'honk', 'tada', 'buzz', 'skid', 'siren', 'slide', 'thud', 'whoosh'];
  s.beats.forEach((b, i) => {
    const at = `beat ${i + 1}`;
    if (!b.scene) p.push(`${at}: needs "scene"`);
    if (!b.say?.trim()) p.push(`${at}: needs "say"`);
    (b.sfx || []).forEach(x => { if (!kinds.includes(x[1])) p.push(`${at}: unknown sfx ${x[1]}`); });
  });
  const words = s.beats.map(b => b.say || '').join(' ').replace(/==/g, '').split(/\s+/).filter(Boolean).length;
  if (words < 100 || words > 190) p.push(`script has ${words} words; aim for 140–170 (50–65 s)`);
  if (!Array.isArray(s.sources) || !s.sources.length) p.push('sources: list the pages that verify every fact');
  if (!s.kit?.title) p.push('kit.title is required');
  if (!s.kit?.hashtags?.length) p.push('kit.hashtags is required');
  return p;
}

// Kit rules from the 2026-12-06 account report: 3–5 specific hashtags, plain (no emojis or symbols).
function validateKit(s) {
  const p = [], h = s.kit?.hashtags || [];
  if (h.length && (h.length < 3 || h.length > 5)) p.push(`kit.hashtags: use 3–5 specific tags (has ${h.length}); e.g. teoricodgt, examenteorico, dgt2026, carnetdeconducir, autoescuela`);
  h.forEach(t => { if (!/^[a-z0-9ñ]+$/.test(t)) p.push(`kit.hashtags: "${t}" must be plain lowercase letters/digits, without # or emojis`); });
  return p;
}

export function validate(s, signs = loadSigns()) { return [...validateFormat(s, signs), ...validateKit(s)]; }

function validateFormat(s, signs) {
  if (s.format === 'toon') return validateToon(s);
  if (s.format === 'curio') return validateCurio(s);
  if (s.format === 'historia') return validateStory(s, signs);
  if (s.format === 'carrusel') return validateCarousel(s, signs);
  if (s.cover && s.scenes) s = { ...s, scenes: [{ type: 'hook', duration: s.cover.duration ?? 0.8, ...s.cover }, ...s.scenes] };   // cover screen counts as the hook
  const p = [];
  if (!/^[a-z0-9-]+$/.test(s.id || '')) p.push('id must be lowercase-kebab-case');
  if (!s.format) p.push('format is required');
  if (!Array.isArray(s.scenes) || !s.scenes.length) return [...p, 'scenes must be a non-empty array'];
  const s0 = s.scenes[0];
  if (s0.type !== 'hook' && !(s0.type === 'grid' && s0.title) && !(s0.type === 'question' && s0.headline)) p.push('first scene must be a "hook", or a "grid" with a "title" (the first second decides retention)');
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
  if (!s.kit?.caption && !s.kit?.title) p.push('kit.title (TikTok description) is required');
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
