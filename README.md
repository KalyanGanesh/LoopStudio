# LoopStudio

Live showcase for **LoopStudio** — a hybrid 2.5D/3D inked cartoon storytelling studio producing high-retention Tenglish YouTube Shorts & long-form explainers.

- **Live Showcase:** <https://kalyanganesh.github.io/LoopStudio/>
- **Repository:** <https://github.com/KalyanGanesh/LoopStudio>

## Studio Channels

| Channel | Focus | Default Style | Cadence (IST) |
| --- | --- | --- | --- |
| **Kota Katha** | History & True Stories | Royal Gold Cinema | Shorts daily `19:00` · Long Tue/Sat `11:00` |
| **AtomAdda** | Science & How It Works | Quantum Neon Lab | Shorts daily `17:30` · Long Wed/Sun `10:30` |
| **Sylicon Bytes** | AI, Tech, News & Facts | Cyber Pulse Dark | Shorts daily `08:30` · Long Thu/Sun `18:00` |

*27 staggered weekly slots · `Asia/Kolkata` · zero cross-channel collisions (`minGap >= 30m`).*

## Publishing a Rendered Sample

After `warangal-mud-fort-v2` finishes rendering in `/home/antigravity/telugu-studio/`, run:

```bash
./scripts/publish-sample.sh
```

This copies the final MP4, poster thumbnail, QA contact sheet, `qa-v2-report.json`, and `warangal-mud-fort-v2.json` (+ `.tenglish-words.json` if present) into `public/`, verifies the Vite production build, commits, and pushes to `main`. GitHub Actions automatically rebuilds and publishes to GitHub Pages.

Use `--dry-run` to copy and build locally without pushing.

## Local Development

```bash
npm install
npm run dev
npm run build
```

> **Security:** `.gitignore` blocks `.env`, `tokens/`, `*.key`, `*.pem`, and credential files. Never commit API keys or OAuth tokens to this public showcase repo.
