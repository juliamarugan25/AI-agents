# Formats

Each format is a sequence of scenes. Copy the skeleton and fill it in. `content/videos/pt09-derecha-en-rojo.json` is a complete, rendered example.

## pregunta-trampa (the channel's backbone)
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
