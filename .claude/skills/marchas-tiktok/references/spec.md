# Video spec reference

One JSON file per video in `content/videos/<id>.json`. The renderer builds the video scene by scene; the total length is the sum of the scene durations (target: 25–45 s).

```jsonc
{
  "id": "pt10-ejemplo",            // kebab-case; also the output folder name
  "format": "pregunta-trampa",     // see formats.md
  "theme": "light",                // "light" (default, current channel look) | "sunset" (3D-sunset palette)
  "header": { "left": "Teórico carnet B", "right": "A tu ritmo. Sin coste." }, // optional override of brand.json
  "scenes": [ /* hook first, cta last */ ],
  "sources": [ { "claim": "…", "ref": "RGC, anexo I, apdo. 4.2.a", "url": "https://www.boe.es/…", "checked": "2026-11-28" } ],
  "kit": {
    "caption": "…",                // TikTok description: the doubt + "comenta A, B o C antes de ver la respuesta"
    "hashtags": ["teoricodgt", "carnetdeconducir", "…"],
    "pinned_comment": "…",         // answer + follow reason
    "post_time": "martes 19:30",
    "sound": "…"                   // optional sound suggestion
  }
}
```

## Scene types

Inline text markup works in `text`, `options`, `explain`, `title`, `items`, `next`: `**bold**` and `==highlight==` (yellow marker).

### `hook` (3 s): also the cover image
| field | |
|---|---|
| `tag` | pill on top, e.g. `"Pregunta trampa #10 · DGT"` |
| `lines` | 1–3 lines: `"texto"` or `{ "text", "hl": true, "size": "s" \| "xs" \| "l" }` |
| `icon` | icon name (below), `"speed:30"` or an emoji |
| `stamp` | rotated red stamp, e.g. `"¿SEGURO?"` |
| `footer` | small red line at the bottom, e.g. `"Ojo: tiene trampa"` |

### `question` (8 s with a 5 s countdown)
`text`, `options` (2–4), optional `icon`, `tag`, `countdown` (seconds, default 5, 0 = none), `prompt` (default "💬 Comenta tu respuesta"; `""` hides it). Duration must be ≥ countdown + 2.

### `reveal` (6 s)
`correct` (0-based index), `explain` (required), optional `verdict` (big brush text, e.g. `"¡Esperas!"`; `verdictBad: true` makes it red), `source`. It reuses the options of the previous `question`, or you can give `options` yourself.

### `explain` (7–10 s)
`title`, `items` (≤ 6), each `"texto"` or `{ "text", "mark": "ok" | "x" | "lie" | "<custom char>" }`. Optional `tag`, `icon`, `source`, `numbered: false`, `stagger` (seconds between items).

### `cta` (4 s)
`text` (default "Sígueme y ==apruebas== el teórico a la primera"), `button` (default "+ Seguir"), `next` (the next episode). It shows the logo and the @handle automatically.

## Icons
`logo stop ceda peligro prohibido no-adelantar semaforo semaforo-ambar semaforo-verde movil cinturon coche ciclista alcohol v16 antiniebla-trasera luz-cruce agente rotonda examen reloj calendario carnet puntos multa check cross niveles`, plus `speed:<n>` for a speed-limit sign. Any emoji also works. To add an icon, write a 200×200 SVG in `renderer/icons.js` using the palette constants there.

## Timing
- Hook ≤ 3 s. The tag, lines, icon and stamp are all on screen by 1.6 s.
- Reading speed is about 3 words per second. A 25-word question needs ≥ 8 s.
- Options appear 0.22 s apart and the countdown ticks every second; sound effects are added automatically.
