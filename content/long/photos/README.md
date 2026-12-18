# Photos for the "trata este vídeo…" style videos

Both photos are AI-generated (RealVisXL V5.0 Lightning, openrail++ licence) on CPU with `gen_sdxl.py`:
768x1344, 6 steps, DPM++ SDE Karras, CFG 1.5. No real people or faces. **Turn on TikTok's "AI-generated content" label when posting.**

| File | Seed | Prompt |
|---|---|---|
| trata-teorico-volante.jpg | 12 | realistic photo from the driver's seat of a modern compact car at golden hour, steering wheel and dashboard in the foreground, empty two-lane country road in Spain through the windshield, warm low sun, soft lens flare, dust in the light, natural colors, shot on iPhone 15, no people |
| trata-teorico-llaves.jpg | 32 | realistic close-up photo of a hand holding car keys, blurred white compact car parked on a Spanish street in the background, golden hour backlight, bokeh, warm tones, candid, shot on iPhone |

Render: `node renderer/manifest.mjs content/long/trata-teorico-volante.json` → `out/<id>/<id>.mp4` (soft music) and `<id>-mudo.mp4` (silent, for adding a trending sound in TikTok).
