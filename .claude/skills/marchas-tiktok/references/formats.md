# Formats

Each format is a sequence of scenes. Copy the skeleton and fill it in. `content/videos/pt09-derecha-en-rojo.json` is a complete, rendered example.

## historia (the addictive format: AI voice + road animation + humour) ← top priority
Julia's favourite references: @CariosityLab ("inmunidad diplomática" for hazard lights, 3D AI characters) and @lodicelaleyyy (top-down motorway, the 1 Oct 2026 emergency-lane rule). What makes them addictive, and what every `historia` must have:
1. **A voice talks from the first frame.** No silent intro. The first line is a provocation aimed at the viewer: *"Si vas siempre por el carril izquierdo, tenemos que hablar."*
2. **Word-by-word captions** (automatic) with 1–3 **==highlighted==** key words per beat.
3. **Something moves or changes every 2–4 s.** One beat = one short sentence (6–16 words) + a change on the road or a card. Never two beats in a row without a visual change.
4. **A character and a joke.** Give the offender a label ("OKUPA", "EL CARACOL") and add a gag card (a `meter` like "Paciencia de los de atrás 100 % → 4 %", an emoji 🦗, a stamp "¿PRUDENTE?").
5. **The rule, quoted.** A `ley` card with the exact article text, then the consequence as a `multa` card (amount counting up, GRAVE stamp).
6. **Two follow and share triggers.** A `pause` overlay near the end ("Si te está gustando, sígueme…"), then a `share` overlay ("Mándaselo a ese amigo que…"). The share line is what gets tags and sends.
7. 30–45 s, 9–11 beats, ~90–130 words. Example: `content/videos/hist-okupa-carril-izquierdo.json`.
- **Humour toolkit** (Julia asked for more humour; use at least 4 per video, with a punchline every 2–3 beats):
  - A **named character** for the offender ("Paco", "El Caracol") who returns all video long (`hero.label`), plus a callback at the end ("mándaselo a tu Paco").
  - **Absurd exaggeration**: "se ha comprado el carril, con hipoteca y todo", "le adelanta una tortuga con turbo".
  - **Everyday comparisons**: "entras, adelantas y vuelves, como al baño en una boda".
  - **Fake UI**: `notif` (a message from Mamá, "GPS: llegada estimada: el jueves"), `logro` ("Logro desbloqueado: Tapón del año"), `meter`, a `stamp` like "VENDIDO".
  - **Deadpan pauses**: a short beat ending in "…" before the punchline ("Y si te pillan haciendo de Paco…").
  - Jokes go in the situation, never in the rule. The law card, the fine and the exceptions stay exact. No stereotypes about gender, age, nationality or region.
- Script tone: colloquial Spain Spanish, "tú", ironic and never insulting. Write numbers the way they're said ("a ciento veinte", "doscientos euros") so the voice reads them naturally.
- Good topics: everyday conflicts on the road that viewers can tag a friend in (left-lane hogging, slow drivers, merging, roundabout lanes, indicators, distance, double parking…). Don't remake those creators' exact topics or jokes.

## carrusel (photo carousel), ALWAYS in Julia's card template
**Rule from Julia (2026-11-29): "hazlo exactamente igual".** Carousels use `renderer/cards.html`, the same look as her posts: light grey card, «Teórico carnet B» header with orange underline and green dot, letter-spaced orange-bar labels («F A L L O  T O N T O  2/5»), light-blue `box` with «#N», Lexend titles with a yellow `hl` line, white bordered item cards, red stamps in Space Grotesk, red footer text. Don't invent new fonts or styles. Deliver **separate photos** (PNG per slide), not a slideshow video (only if a spec sets `"slideshow": true`).
Slide fields: `label`, `tag` (pink pill), `box {num, text}`, `lines` (like hook lines: `{text, hl, size: "s"}`), `items` (`{speed|sign|emoji|n|mark, text, small}`), `quiz [{q}]`, `icon` (`sign:R-308` or emoji, big), `stamp {text, x, y, rot}`, `foot` (red line). Examples: `content/videos/fallo-tonto-2-parar-estacionar.json`, `content/videos/apuntes-dia2-velocidades.json`.
Julia also likes the **notebook look** (`"theme": "libreta"`, `renderer/slides.html`, same as her pinned «Teórico para aprobar en 7 días»): use it for the **«apuntes / Día N/7»** carousels (example `content/videos/apuntes-dia2-velocidades-libreta.json`), and when unsure, make both versions so she can choose. Always deliver separate PNG photos.

### Older notes on the notebook carousel
Lined notebook paper, handwriting (Caveat), highlighter, red circles, sticky notes, official sign images. Output: one PNG per slide in `out/<id>/slides/` (upload them in TikTok photo mode, in order) and an MP4 slideshow as an alternative. Example: `content/videos/apuntes-dia2-velocidades.json`.
- Series «Día N/7» follows the plan from the pinned video: 1 señales · 2 velocidades · 3 prioridad y adelantar · 4 alcohol y puntos · 5 seguridad · 6 normas 2026 · 7 tests y repaso. The cover slide shows the checklist with the previous days ticked; the last slide announces the next day.
- 6–9 slides: cover → 4–6 content slides (one idea each, ≤ 6 items) → mini test (answers ONLY in the pinned comment, to drive comments) → next episode + «Síguenos para aprobar el teórico lo antes posible y gratis» (Julia's bio).
- Markup: `==highlight==`, `++pink highlight++`, `((red circle))`, `**orange**`. Items: `{speed: 50}` (red-ring sign; `min: true` for blue minimum), `{sign: "R-308"}`, `{check: true|false}`, `{n: 1}`, `{emoji}`, plus `text` and `small`. Slide extras: `kicker`, `title`, `title_size`, `sub`, `items`, `quiz: [{q}]`, `note {head, text, x, y, rot}`, `doodles [{sign, x, y, size, rot}]`.

## fallo tonto N/5 (Julia's series)
One typical exam mistake per post, numbered. Julia made #1 («No leer el «NO»»). Example #2: `content/videos/fallo-tonto-2-parar-estacionar.json` (carousel). The last slide teases the next number.

## serie «1 PREGUNTA AL DÍA» (daily historia episodes, Julia's main series)
The plan, structure and episode list are in `content/series/una-pregunta-al-dia.md`. Read it first.
- `historia` spec + `"series": { "name": "1 PREGUNTA AL DÍA", "ep": N }`; id `diaNN-…`; cover tag `PREGUNTA #N`.
- Overlays: `quiz` (beat with `"pad": 3.2` so the 3 s countdown runs in silence), then `answer {options, correct}` in the next beat, then `streak {day: N}`.
- The end teaser must be the next episode in the plan, and after producing episode N, mark it ✅ in the plan file.
- Example: `content/videos/dia01-movil-soporte.json`.

## cruce «¿Qué coche pasa primero?» (top-down junction quiz; reference @mydmvtest, 275K plays in 20 s)
`historia` spec with `"scene": "cruce"`: Julia's light panel with the question at frame 0, a top-down junction, numbered cars (`cruce.cars: [{n, arm: S|N|E|W, color}]`, all going straight), official signs at the corners (`cruce.signs: {S: "R-2"}`), a `countdown` overlay (beat `pad` ≥ 5), then beats with `move: [n…]` (cars in the same beat leave together; the rank badge 1º/2º appears at their stop line) while the voice explains the rule. Double-check the order against RGC 56/57 before writing; avoid layouts where two cars would deadlock. Example: `content/videos/cruce-02-stop.json`.

## «Conductores que…» (humour monologue; reference @cariositylab, 27K–245K plays)
A recognisable annoying-driver archetype with a nickname («El Faro»), a voice-over monologue, a gag every 2–3 s, then **the real rule** (verified) + fine, and «etiqueta a tu ___». Night road: `road.night: true`, `hero.beam` / `special.beam: "low"|"high"`, oncoming cars `oncoming: true`, `glare` overlay. Write our own jokes; never reuse theirs. Example: `content/videos/conductores-que-01-largas.json`.

## guía gratis (lead magnet: Julia's 20-page «Resumen Permiso B»)
Pages are in `content/guia/pages/p-NN.jpg` (rendered from her PDF). Light videos can show them with a `page` scene (`{type: "page", tag, image: "../content/guia/pages/p-07.jpg", caption, rot, stamp, say}`), and card carousels with a slide `image` (+ `image_w`). CTA: «Comenta «GUÍA» y te la envío» (more comments; TikTok bio links need 1,000 followers). Examples: `guia-01-promo`, `guia-02-minitest`, `guia-carrusel`.

## pregunta-trampa (exam-style quiz)
One everyday situation where intuition fails. Series numbering creates the follow habit.
`hook (3) → question (8) → reveal (6) → explain "La trampa" (7–9) → cta (4)` ≈ 30 s
- Hook: `tag "Pregunta trampa #N · DGT"`, lines `["¿La aciertas", {hl:"a la primera?"}, {s:"<situación corta>"}]` or the situation itself as a question. Stamp `¿SEGURO?` / `¿PARAS?` / `¿LEGAL?`. Footer `"Ojo: tiene trampa"`.
- The explain scene answers "when IS it allowed / what changes if…", the exceptions that come up in the exam.

## reto (rapid-fire challenge: "3 preguntas, 3 segundos", "4 niveles")
`hook → [question (countdown 3) → reveal (3–4)] × 3–4 → explain "¿Cuántas sacaste?" → cta` ≈ 40–45 s
- Each question gets `tag "Nivel 1 · Fácil"` … `"Nivel 4 · Experto"` (or `"1/3"`). Keep the questions short (≤ 15 words).
- The scoring scene uses items like `"3/3 → apruebas seguro"`, with `mark` set to the score.
- Caption: "Comenta tu nota 👇". Comments of the form "3/3" boost reach.

## lista ("Los 5 fallos más tontos", "Plan teórico 7 días")
`hook → explain (items 1–3) → explain (items 4–5) → cta` ≈ 25–35 s
- Use `mark: "x"` for mistakes and `"ok"` for the fixes. Split at 3 items per screen so it stays readable.
- CTA: "Guárdalo para antes del examen". Saves are a strong signal.

## dos-verdades (2 verdades y 1 mentira)
`hook → question (options = the 3 statements, prompt "💬 ¿Cuál es la mentira?") → reveal (correct = the lie, verdict "¡Mentira!", verdictBad) → explain (why each true one is true) → cta`

## explicacion (a rule explained in 4 steps / visual tutorial)
`hook → explain (steps, numbered) → explain (common mistakes, mark x) → cta`
- Use the `sunset` theme for tutorials, to match the 3D-sunset series ("Aparcar en paralelo").

## dato (awareness, with official statistics only)
`hook (the number, e.g. {text:"1.775", hl:true}) → explain (3 causes, each with its source) → cta`
- Only use numbers from the DGT/INE and cite them in `source`. Keep the tone respectful.

## grid (sign sheet that fills with ticks: the "Learn Road Signs" format)
One full screen of 12–28 official signs. A tick lands on each one in turn, about 2.4 s apart. The finished sheet is a study card people **save**: the reference video (@tipstok421, "Learn Road Signs") had 677k plays and 3.8k saves.
`grid (title acts as the hook, 24 signs, quiz: true) → cta "Guárdalo"` ≈ 60–65 s. Example: `content/videos/grid-senales-peligro.json`.
- **quiz: true** (default for this channel): names stay hidden until the ✓, so viewers say them out loud first. Caption: "comenta tu nota /24".
- One family per video, for a clean sheet: peligro (P), prioridad (R-1…R-5), prohibición (R-100…R-308), obligación (R-400…), indicación (S). Use the sign codes from `renderer/signs/es/catalog.json`.
- 4 columns × 6 rows = 24 is the sweet spot. Labels default to the official `name`; set `label` only to shorten without changing the meaning (P-2 → "Prioridad de la derecha").
- Series idea: "Todas las señales del teórico, parte 1/8". Each CTA names the next family.
- Lookalikes make great follow-ups: a `question` with `"icon": "sign:R-307"` vs `"sign:R-308"` ("¿parada o estacionamiento?").

## senal (which sign is it? — single-sign quiz)
`hook ("¿Qué significa?", icon "sign:<code>") → question (icon sign, 3 options from the catalog names) → reveal (explain = the official definition, simplified) → cta`
- The wrong options should be names of lookalike signs from the catalog.

## Hook bank (proven on the channel; vary them, don't repeat the same one twice in a week)
- ¿La aciertas a la primera?
- 3 preguntas, 3 segundos: ¿cuántas sacas?
- ¿Aprobarías el teórico? Solo 5 preguntas
- ¿<Acción cotidiana>… y que sea legal?
- ¿<Situación>? ¿nunca? / Casi todos fallan
- Los 5 fallos más tontos del teórico
- ¿Cuándo enciendes esta luz? ¿seguro que la usas bien?
