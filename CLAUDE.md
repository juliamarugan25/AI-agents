# Marchas — TikTok content for @marchasteorico

Short videos that help people pass the Spanish driving theory exam (permiso B). The audience is Spain, plus a growing Latin American segment (licence exchange).

- **Making videos:** use the `marchas-tiktok` skill (`.claude/skills/marchas-tiktok/SKILL.md`). It covers topic choice, legal verification, specs, rendering and the publishing kit.
- **Render:** `node renderer/render.mjs content/videos/<id>.json [--preview] [--no-sfx]` → `out/<id>/` (MP4, cover.jpg, contact.jpg, kit.md). First time: `cd renderer && npm ci && npx playwright install chromium`; ffmpeg must be installed.
- **Validate:** `node renderer/validate.mjs content/videos/*.json`
- **Signs:** `renderer/signs/es/` has 410 official sign images, with code, name and definition in `catalog.json`. Use `"icon": "sign:R-2"` or a `grid` scene.
- **Drive + sheet:** after rendering a final MP4, run `node scripts/publish-drive.mjs <id>`. It uploads to Julia's Drive and adds the row to the sheet *Tiktok AI Agent* (needs `MARCHAS_DRIVE_WEBHOOK` and `MARCHAS_DRIVE_TOKEN`).
- **Catalog:** `content/catalog.csv` lists every published or draft video with its views. Read it before choosing topics and update it after creating videos.

Rules:
- Accuracy first. Every rule, number, fine or point value on screen must be verified in this session against the consolidated BOE text or an official DGT page, and recorded in the spec's `sources`. Never write rules or statistics from memory. The RGC was renumbered by RD 465/2025.
- On-screen copy is in Spanish (Spain, tú form); code and docs are in English.
- Never publish to TikTok or commit rendered videos (`out/` is gitignored). Videos are delivered as GitHub Actions artifacts or local files.
