---
name: marchas-tiktok
description: Creates TikTok videos for the @marchasteorico channel (Spanish driving-theory exam, permiso B). It picks topics, checks every rule against the BOE/DGT, writes video specs, renders 1080x1920 MP4s with the channel's look and writes a publishing kit. Use it when asked for new Marchas/TikTok videos, a week of content, a video about a traffic rule, or to update the channel's view stats. Triggers: "marchas", "vídeo tiktok", "pregunta trampa", "teórico", "contenido para la semana".
---

# Marchas TikTok content

Goal: get people preparing the Spanish theory exam (teórico, permiso B) to **watch to the end, comment and follow**. The bio promise is *"Sácate el teórico en solo 1 semana practicando con nosotros"*. Every video has to deliver on that promise and give viewers a reason to come back tomorrow.

Accuracy comes before reach. A wrong rule costs a learner their exam and the channel its credibility. **Never** render a rule you have not verified in the current consolidated BOE text or on an official DGT page during this run.

## Commands

The request can be free text. Map it to one of these:

| Request | What to do |
|---|---|
| `generate [N]` (default 3) / "haz vídeos" | Full pipeline below, N new videos |
| `apuntes día N` / "carrusel" | Notebook carousel (format `carrusel`, see formats.md) |
| `fallo tonto` | Next «fallo tonto N/5» |
| `pregunta del día` / "siguiente episodio" | Next episode of the daily series (see `content/series/una-pregunta-al-dia.md`) |
| `video sobre <tema>` | Full pipeline, 1 video on that topic |
| `week` / "plan de la semana" | Write `content/plan-YYYY-WW.md` with 7 ideas (format, hook, rule, source to check), no rendering |
| `stats` + pasted numbers or screenshot | Update `views` in `content/catalog.csv`, then rewrite the "What is working" section of [references/growth.md](references/growth.md) |
| `render <id>` | `node renderer/render.mjs content/videos/<id>.json` |

## Performance review 2026-12-11: READ FIRST, it adds to the 2026-12-06 report
Read `content/strategy/revision-2026-12-11.md`. In short: likes are fine, but profile visits (0.7 %), comments (0.2 %) and shares (0.45 %) leak. Use **opinion comment asks on half the posts** («¿Multa o no? Comenta MULTA o NO»), the weekly **«¿Multa o no?»** series (`content/videos/multa-o-no-1-manos-libres.json`), CTAs that give **a reason to follow** («Próximo: …»), remakes of proven winners («¿La aciertas a la primera?», «Límites en ciudad»), 2–3 variations of any spike within 72 h, and no invented statistics on screen. The style stays.
- **«¿Cuánto te multan?»** (Julia, 11 Dec): surprising fines and points, 3 options with euros + points, explain scene «Lo que sorprende» comparing nearby cases. Example `content/videos/cuanto-multan-1-movil.json`. Fines come from LSV arts. 76, 77, 80, anexo II (points) and anexo IV (speed): verify each one in the consolidated BOE text, and never put «solo» on a speeding fine without the next band.
- **Dark footer band** (Julia, 11 Dec): the light template has a navy band with an orange top edge on the bottom 370 px, so the white view count on the profile grid stays readable. Keep content above it; the comment prompt is a white pill so it reads on either ground.

## Account report 2026-12-06: READ FIRST, it overrides older guidance
Read `content/strategy/informe-2026-12-06.md` and the current week plan (`content/plan-YYYY-WNN.md`). In short:
- **Mix:** 1 «Pregunta trampa #N» a day (3 s timer, question at frame 0, A/B/C; generator example `content/videos/pt13-ciclista-menos-20.json`) + 2–3 «apuntes» notebook carousels a week + «Lo que cambia» posts on RD 518/2026; from week 3, risk perception («¿cuándo frenas?», own animation only) and «¿Aprobarías hoy?». **Curiosities only when tied to an exam question** (median 68 views).
- **Search phrase first** in the voice, the on-screen tag and the caption («examen teórico DGT 2026», «preguntas trampa teórico», «nuevas normas DGT octubre 2026»…).
- **Hashtags: 3–5 plain tags** (`teoricodgt, examenteorico, dgt2026, carnetdeconducir, autoescuela`); `validate.mjs` enforces this.
- **Comment ask = one letter or word** («Comenta solo la letra: A, B o C»); the pinned comment holds the answer and the series promise («Mañana, la pregunta #N+1. Sigue para no perderla»).
- **Cadence:** 1–2 posts a day, ≥ 4 h apart, never in batches; test 13:30 vs 20:30 for two weeks. `kit.post_time` points at the week plan.
- **Keep/drop rule:** keep a format if its median beats 273 views after ≥ 8 posts, drop it if it stays under 100.
- The «¡Oye, oye, oye!» opener stays for toon/curio videos; quizzes open on the question itself (the timer is the hook).

## Julia's growth plan and 30-day calendar (2026-11-29), superseded where the 2026-12-06 report differs
Read `content/strategy/plan-y-calendario.md` first. In short: ~80 % «¿la aciertas?» quizzes numbered from #11 on; the **question on screen at frame 0** (opening `question` scene with `instant: true` and a 3–5 word `headline` that is also the cover); a **voice-over** reading the question with the keywords «test DGT / examen teórico / permiso B» (`voice` + `say` on each scene); «¿A, B o C? Comenta antes de ver la respuesta»; the caption template and hashtags `testdgt, examenteorico, carnetdeconducir, permisob, autoescuela, dgt2026`; nothing important in the bottom 15 %. When asked for «more videos», produce the next calendar days. Example: `content/videos/cal02-pt12-margen-adelantar.json`.
Never use invented percentages in hooks (e.g. «el 80 % falla»), even if a plan suggests them.

## Pipeline (generate)

1. **Read the state.** Read `content/catalog.csv` (what is published, views, next series numbers) and [references/growth.md](references/growth.md) (what performs). Never repeat a topic+format pair that is already in the catalog.
2. **Pick the mix.** For N videos, follow the format weights in growth.md (updated 2026-11-29: **notebook carousels and numbered series perform best**; `historia` stays for the daily series). Default for 3: one `carrusel` (Día N/7), one «fallo tonto» and one «1 pregunta al día». Check `content/catalog.csv` for the series numbers Julia already used: she also posts her own videos. Prefer everyday situations where people's intuition is wrong or that they want to tag a friend in.
3. **Verify the rule** (mandatory, see [references/legal.md](references/legal.md)):
   - Fetch the consolidated text (`https://www.boe.es/buscar/act.php?id=BOE-A-2003-23514` for the RGC, `id=BOE-A-2015-11722` for the LSV). Use the DGT site for fines, points and procedures.
   - Find the exact article or annex section. **Articles were renumbered by RD 465/2025**: traffic-light meanings, for example, are now in anexo I, apdo. 4, not art. 146. Check for later changes too (RD 518/2026 took effect on 01/10/2026).
   - Write each claim shown on screen into `sources[]` with `ref`, `url` and `checked` (today's date).
   - If you cannot reach or confirm the source, **drop the topic**. Do not render from memory.
   - Never invent statistics ("el 80 % falla"). Only use numbers from an official source, and cite it.
4. **Write the spec** (with a short `title` for the sheet, and in `kit`: `title` = the TikTok description in Julia's style, a short question with 1–2 emojis and no hashtags; `hashtags` = 3–5 plain tags, default `teoricodgt, examenteorico, dgt2026, carnetdeconducir, autoescuela`, swapping one for a topic tag if useful; the `title` starts with the search phrase) in `content/videos/<id>.json`, following [references/spec.md](references/spec.md) and the format templates in [references/formats.md](references/formats.md). Ids follow the catalog convention: `pt10-…`, `reto-…`, `lista-…`, `exp-…`, `grid-…`, `senal-…`. For anything about signs, use the official images and names in `renderer/signs/es/catalog.json` (extracted from the BOE catalog). The catalog itself is the source: cite *Catálogo de señales, RD 465/2025* and still confirm that the sign hasn't changed since.
5. **Validate and preview.** Run `node renderer/validate.mjs content/videos/<id>.json`, then `node renderer/render.mjs content/videos/<id>.json --preview`. **Look at** `out/<id>/contact.jpg` and `out/<id>/cover.jpg` with the Read tool. Check that:
   - the cover reads in under 1 second, with a big hook and the highlighted key phrase, because the profile grid shows it;
   - no text is clipped and nothing overlaps the stamp or icon;
   - the correct option is the one the source supports.
   - for grids, the bottom row is visible and every label is readable.
   Fix the spec and preview again until it is clean.
6. **Render** the MP4: `node renderer/render.mjs content/videos/<id>.json`. This takes about 50 s per 30 s of video. `historia` videos need `pip install piper-tts`; the voice downloads itself on first use. You can't hear audio, so tell Julia to listen to the voice before posting.
7. **Send it to Julia's Drive and sheet.** Every time you render a final MP4, run `node scripts/publish-drive.mjs <id>`. It uploads the MP4 to the Drive folder *Marchas · Vídeos TikTok* (with the cover and kit in *Portadas y kits*). It also adds or updates the row in the Google Sheet *Tiktok AI Agent* (https://docs.google.com/spreadsheets/d/17pogmzezuOHl37TnrGPgSK_9Te_RF9vqHTtaPqYktpg), with the spec's `title` in **Tiktok Video**, the Drive link in **Link**, `kit.title` in **Title** and the hashtags in **Hashtags** (columns are matched by header name). If it says the webhook isn't configured, tell Julia the video is not in the sheet yet. Never skip this silently. (In the GitHub workflows that render for you, the workflow does this step.)
8. **Log it.** Append a row to `content/catalog.csv` with `status=draft` and empty views, and bump the series number.
9. **Report.** For each video, give the hook, the correct answer, the sources checked, the Drive link and the path to `out/<id>/`. Say plainly if anything was dropped and why.

## Marchas Toons (2026-12-03)
For funny episodes with character cars (Disney/Pixar-level polish was the brief), use the `toon` format: [references/toon.md](references/toon.md). The cover is still Julia's template.
**Since 2026-12-04, use `"style": "pro"`** (Julia: no faces or eyes, nothing childish; a professional explainer look). It adds the «¿Quién tiene la culpa?», «Mitos al volante» and «Más falladas» formats; see the pro section of toon.md.

## «¡Oye, oye, oye! ¿Sabías que…?» hook (Julia, 2026-12-05): EVERY video
Julia: «Tienes 5 segundos para captar la atención». Every new video opens with this hook:
- **No cover/thumbnail screen** (Julia, 2026-12-05: «quita el thumbnail»): the video starts straight in the action. Toons use `"hook": {"shout": "¡Oye, oye, oye!", "ask": "¿Sabías quién paga si ==A frena de golpe==?"}` (shown over the first shot for ~2.4 s; `until`, `askAt` optional) instead of `cover`. Older light videos may still use `cover` with `tagHook: true`.
- **Curio videos** (voice): the first beat starts «¡Oye, oye, oye! ¿Sabías que…?», the shout/«¿SABÍAS QUE…?» badge is on screen at frame 0, and the visual gag lands before second 5. The last line loops back into the hook.

## Curiosidades (`curio` format, 2026-12-05)
50–65 s voiced 2.5D explainers drawn in code: `renderer/curio.html` (engine: beats → scene groups, word-synced captions, transitions, SFX, generated music bed in `renderer/music.mjs`) + a scene pack `renderer/curio/<pack>.js`. A spec lists `beats: [{scene, mode?, say, sfx: [[word|sec, kind]]}]`; scenes cue animations on spoken words with `p.w('word')`. `uses: ["flecha"]` borrows the coral car, clouds and dashboard from another pack. Examples: `curio-flecha-deposito`, `curio-chanclas`. Process: script approval → 3 sample frames → render. Voice is the free Piper placeholder until Julia approves Luca per video.

## Visual rule (updated 2026-11-30 from Julia's own covers)
Every light video and card carousel uses the **«Marchas.» template**: logo icon + «Marchas.» wordmark at the top, «Teórico carnet B» with the orange underline and «● A tu ritmo. Sin coste.» with the green dot, a pink tag pill with an offset ink shadow, **Space Grotesk** titles (the key line on a full-width yellow band), red Space Grotesk stamps on white, **Inter** for small text, and the red footer line. This is built into `renderer/template.html` (`theme: "light"`) and `renderer/cards.html`. Never change fonts or styles on your own; propose changes first.
**Every light video gets a `cover`** (Julia: «hazlo con una pantalla cover chula»): `{tag, lines: [line, {hl: true}, {size: "s"}], icon, stamp, footer}`, exactly like her covers: 3 short lines (each fits on one line automatically), the key 2–4 words on the yellow band, a big icon (`sign:…`, `speed:…`, `cerveza`, `ciclista`, `examen`…), a short stamp (≤ 9 characters looks best) and a red footer CTA. It becomes frame 0 (0.8 s), so TikTok uses it as the thumbnail, and `out/<id>/cover.jpg` is saved too. Example: `content/videos/alcohol-01-cuantas-canas.json`.

## Copy rules (Spanish, España)

- Tú form, short sentences, ≤ 12 words per line on screen, ≤ 3 lines in the hook.
- Hook = a challenge or a doubt, never a statement: *"¿La aciertas a la primera?"*, *"¿Girar a la derecha en rojo?"*, *"3 preguntas, 3 segundos"*.
- The highlighted (`hl`) line holds the 2–4 words that carry the doubt.
- Stamp: one short emotional word in caps with question marks (*¿SEGURO?*, *¿PARAS?*, *¿LEGAL?*).
- Wrong options must be **plausible**: the common mistake, the one that "sounds legal". No joke options, except at most one per video.
- Always reveal, and always explain *why*, citing the norm on screen (`source`).
- End with the CTA scene: the follow reason plus a concrete next episode (*"Mañana: Pregunta trampa #10"*).
- Neutral Spanish that also works for the Latin American audience. Where it helps, add one line comparing Spain with LatAm or the US: that segment converts well.

## Things not to do

- Do not copy other creators' videos, sounds or exact phrasing. Do not use DGT logos or present the channel as official.
- No fear-mongering or gore in the awareness videos. Use real statistics with their source.
- Do not publish to TikTok automatically. Julia reviews the PR, downloads the MP4 and posts it with a trending sound (see the kit).
