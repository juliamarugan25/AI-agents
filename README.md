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

## Render locally
```bash
cd renderer && npm ci && npx playwright install chromium && cd ..
node renderer/render.mjs content/videos/pt09-derecha-en-rojo.json            # full MP4
node renderer/render.mjs content/videos/pt09-derecha-en-rojo.json --preview  # fast stills
```
Fonts: Lexend and Caveat Brush (SIL Open Font License, see `renderer/fonts/`). Sign images come from the official catalog in the BOE (RD 465/2025); official texts and their annexes are not subject to copyright (art. 13 LPI). To rebuild them: `python3 scripts/extract-signs.py rd465.pdf` (needs poppler-utils and Pillow).
