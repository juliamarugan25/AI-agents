# Marchas · TikTok content factory

Generates the videos for [@marchasteorico](https://www.tiktok.com/@marchasteorico) (*Sácate el teórico en solo 1 semana*): pregunta trampa, retos, listas, tutorials and sign-sheet quizzes in the channel's flat style, with every rule checked against the BOE/DGT.

```
.claude/skills/marchas-tiktok/   the AI skill: workflow, formats, growth playbook, legal protocol
content/videos/*.json            one spec per video (scenes, sources, publishing kit)
content/catalog.csv              everything published, with views (feeds topic choice)
renderer/                        HTML + Playwright + ffmpeg renderer → 1080x1920 MP4
renderer/signs/es/               410 official sign images + names (from the BOE catalog, scripts/extract-signs.py)
.github/workflows/               automation (see below)
```

## How to use it

**With Claude Code** (desktop app, CLI or claude.ai/code), in this repo:
> haz 3 vídeos nuevos · haz una pregunta trampa sobre rotondas · plan de la semana · stats: (paste views)

**From GitHub, no computer needed:**
| Workflow | When | What you get |
|---|---|---|
| **Weekly TikTok content** | Every Sunday, or *Actions → Run workflow* (choose how many + topic) | A pull request with new specs. The MP4s, covers and kits are in the run's *Artifacts* |
| **Claude** | Open an issue using the *Idea de vídeo* template, or comment `@claude …` | Claude makes the video and opens a PR |
| **Render videos** | Any PR or push that changes `content/videos/` | The MP4s as artifacts |

Review the PR, download the artifact, post on TikTok with the caption, hashtags and pinned comment from `kit.md`, and add a trending sound. Merging the PR keeps the catalog up to date.

### One-time setup
1. **Repository secret** (*Settings → Secrets and variables → Actions*): `ANTHROPIC_API_KEY` (from console.anthropic.com) **or** `CLAUDE_CODE_OAUTH_TOKEN` (run `claude setup-token` if you have a Claude subscription).
2. *Settings → Actions → General* → enable **"Allow GitHub Actions to create and approve pull requests"**.
3. For `@claude` in issues, install the Claude GitHub app: run `/install-github-app` in Claude Code, or go to https://github.com/apps/claude. Only users with write access to the repo can trigger it.

## Google Drive y Sheet (where every video ends up)
Every video the pipeline renders is uploaded to your Drive folder **Marchas · Vídeos TikTok** and logged in the sheet [Tiktok AI Agent](https://docs.google.com/spreadsheets/d/17pogmzezuOHl37TnrGPgSK_9Te_RF9vqHTtaPqYktpg). Columns are filled by header name: **Tiktok Video**, **Link** (MP4 in Drive), **Title** (TikTok description), **Hashtags**, and optionally **Comentario fijado** and **Publicar** if you add those headers. Covers and publishing kits go in the subfolder *Portadas y kits*. Re-rendering a video updates its row instead of adding a new one.

One-time setup (5 minutes):
1. Open the sheet → **Extensiones → Apps Script**. Replace the code with [`integrations/google-sheet/Code.gs`](integrations/google-sheet/Code.gs) and save.
2. Choose the `setup` function → **Ejecutar** → accept the permissions (Drive and Sheets, your own account). Under *Registro de ejecución* it shows the Drive folder link and a **TOKEN**.
3. **Implementar → Nueva implementación** → type *Aplicación web* · Ejecutar como: **Yo** · Quién tiene acceso: **Cualquier usuario** → Implementar → copy the web-app URL (ends in `/exec`).
4. In GitHub, *Settings → Secrets and variables → Actions*, add `MARCHAS_DRIVE_WEBHOOK` (the URL) and `MARCHAS_DRIVE_TOKEN` (the token).
5. To fill the sheet with the videos that already exist: *Actions → Render videos → Run workflow* (leave it empty to render and upload all of them).

"Cualquier usuario" only means the URL can be called. Without the token it refuses everything, and the script only writes to that one folder and sheet. If you change the code later, use *Implementar → Gestionar implementaciones → Editar → Nueva versión* so the URL stays the same.

## Render locally
```bash
cd renderer && npm ci && npx playwright install chromium && cd ..
node renderer/render.mjs content/videos/pt09-derecha-en-rojo.json            # full MP4
node renderer/render.mjs content/videos/pt09-derecha-en-rojo.json --preview  # fast stills
MARCHAS_DRIVE_WEBHOOK=… MARCHAS_DRIVE_TOKEN=… node scripts/publish-drive.mjs pt09-derecha-en-rojo  # → Drive + sheet
```
Voice (historia videos): **Microsoft Azure neural TTS**, Castilian voice *es-ES-AlvaroNeural* (free tier: 500,000 characters/month). Needs the secrets `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` (e.g. `westeurope`). If Azure fails, the renderer falls back to Piper (*es_ES-davefx*) and warns. Kokoro is also supported (`kokoro:em_alex`) but its Spanish isn't a native Spain accent.
Fonts: Lexend and Caveat Brush (SIL Open Font License, see `renderer/fonts/`). Sign images come from the official catalog in the BOE (RD 465/2025); official texts and their annexes are not subject to copyright (art. 13 LPI). To rebuild them: `python3 scripts/extract-signs.py rd465.pdf` (needs poppler-utils and Pillow).
