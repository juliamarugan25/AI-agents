# Photos for the "trata este vídeo…" style videos

The volante, llaves, ordenador, lluvia, mirador and amanecer photos are AI-generated (RealVisXL V5.0 Lightning, openrail++ licence) on CPU with `gen_sdxl.py`:
768x1344, 6 steps, DPM++ SDE Karras, CFG 1.5. No real people or faces. **Turn on TikTok's "AI-generated content" label when posting.**

| File | Seed | Prompt |
|---|---|---|
| trata-teorico-volante.jpg | 12 | realistic photo from the driver's seat of a modern compact car at golden hour, steering wheel and dashboard in the foreground, empty two-lane country road in Spain through the windshield, warm low sun, soft lens flare, dust in the light, natural colors, shot on iPhone 15, no people |
| trata-teorico-ordenador.jpg | 41 | realistic photo of a laptop on a wooden desk at night, warm desk lamp, notebook and pen, coffee mug, study atmosphere, no people. Our real test screen (renderer test16x9.html) is composited onto the laptop screen with a perspective transform |
| trata-teorico-llaves.jpg | 32 | realistic close-up photo of a hand holding car keys, blurred white compact car parked on a Spanish street in the background, golden hour backlight, bokeh, warm tones, candid, shot on iPhone |
| trata-teorico-lluvia.jpg | 7 | realistic photo from inside a car at night in the rain, raindrops on the windshield, blurred city lights bokeh of a Spanish street, warm orange and blue tones, dashboard softly lit, cozy moody atmosphere, shot on iPhone 15, no people |
| trata-teorico-mirador.jpg | 5 | realistic photo of a white compact car parked at a coastal viewpoint in Spain at sunset, Mediterranean sea and cliffs, golden pink sky, seen from behind at a distance, cinematic, natural colors, shot on iPhone, no people (number plate and badge blurred afterwards) |
| trata-teorico-amanecer.jpg | 3 | realistic photo from the driver's seat at sunrise, empty highway in Spain through the windshield, soft fog in the fields, coffee cup in the cup holder, steering wheel in the foreground, calm hopeful mood, warm light, shot on iPhone 15, no people |

`trata-teorico-apuntes.jpg` is not AI: it is a screenshot of `renderer/notes.html` (checklist «repaso antes del examen») with rotation, bottom blur, vignette and a warm grade.

Render: `node renderer/manifest.mjs content/long/<id>.json` → `out/<id>/<id>.mp4` (still and silent; set `"zoom"` > 0 for a slow zoom), `<id>.png` and `cover.jpg`.
