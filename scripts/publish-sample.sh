#!/usr/bin/env bash
set -euo pipefail

# LoopStudio publish helper — copies the latest rendered Kota Katha sample Short,
# poster, QA contact sheet, QA report, and dual-track script from telugu-studio/,
# rebuilds the Vite showcase, commits, and pushes to KalyanGanesh/LoopStudio (auto-deploys GitHub Pages).

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
STUDIO_DIR="${TELUGU_STUDIO_DIR:-/home/antigravity/telugu-studio}"
EP_SLUG="${EP_SLUG:-warangal-mud-fort-v2}"
EP_DIR="${STUDIO_DIR}/channels/history-kingdoms/episodes/${EP_SLUG}"
EP_JSON="${STUDIO_DIR}/channels/history-kingdoms/episodes/${EP_SLUG}.json"

DRY_RUN=false
if [[ "${1:-}" == "--dry-run" ]]; then
  DRY_RUN=true
fi

echo "==> LoopStudio Publish Sample (${EP_SLUG})"
echo "    Source: ${EP_DIR}"
echo "    Target: ${REPO_DIR}/public"

mkdir -p "${REPO_DIR}/public/media" "${REPO_DIR}/public/data"

# 1. Copy final MP4
for candidate in \
  "${EP_DIR}/${EP_SLUG}.mp4" \
  "${EP_DIR}/final.mp4" \
  "${EP_DIR}/output.mp4"; do
  if [[ -f "${candidate}" ]]; then
    cp "${candidate}" "${REPO_DIR}/public/media/warangal-mud-fort-v2.mp4"
    echo "    [OK] Video -> public/media/warangal-mud-fort-v2.mp4 ($(du -h "${candidate}" | cut -f1))"
    break
  fi
done

# 2. Copy or convert poster thumbnail to crisp JPG
for candidate in \
  "${EP_DIR}/warangal-thumb.jpg" \
  "${EP_DIR}/${EP_SLUG}.thumbnail.jpg" \
  "${EP_DIR}/${EP_SLUG}.thumbnail.png" \
  "${EP_DIR}/thumbnail.png"; do
  if [[ -f "${candidate}" ]]; then
    if [[ "${candidate}" == *.png ]] && command -v ffmpeg >/dev/null 2>&1; then
      ffmpeg -y -loglevel error -i "${candidate}" -q:v 2 "${REPO_DIR}/public/media/warangal-thumb.jpg"
    else
      cp "${candidate}" "${REPO_DIR}/public/media/warangal-thumb.jpg"
    fi
    echo "    [OK] Poster -> public/media/warangal-thumb.jpg"
    break
  fi
done

# 3. Copy QA contact sheet
for candidate in \
  "${EP_DIR}/qa-contact-sheet.png" \
  "${EP_DIR}/qa-v2-contact-sheet.png" \
  "${EP_DIR}/contact-sheet.png"; do
  if [[ -f "${candidate}" ]]; then
    cp "${candidate}" "${REPO_DIR}/public/media/warangal-contact-sheet.png"
    echo "    [OK] Contact sheet -> public/media/warangal-contact-sheet.png"
    break
  fi
done

# 4. Copy QA v2 report into public/data/qa-v2-summary.json
QA_SRC=""
for candidate in \
  "${EP_DIR}/qa-v2-report.json" \
  "${EP_DIR}/qa-report.json"; do
  if [[ -f "${candidate}" ]]; then
    QA_SRC="${candidate}"
    break
  fi
done

if [[ -n "${QA_SRC}" ]]; then
  node -e '
    const fs = require("fs");
    const raw = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
    const outPath = process.argv[2];
    const hasVideo = fs.existsSync(process.argv[3]);
    const hasContact = fs.existsSync(process.argv[4]);
    const hasPoster = fs.existsSync(process.argv[5]);
    const normalized = {
      schemaVersion: "2.0",
      status: raw.passed === true ? "pass" : raw.passed === false ? "fail" : "measured",
      episodeId: raw.episodeId || "warangal-mud-fort-v2",
      channel: "Kota Katha",
      updatedAt: raw.checkedAt || raw.timestamp || new Date().toISOString(),
      passed: typeof raw.passed === "boolean" ? raw.passed : null,
      summary: raw.summary || (raw.passed ? "Measured v2 QA gates passed." : "Measured v2 QA report published."),
      media: {
        videoUrl: hasVideo ? "./media/warangal-mud-fort-v2.mp4" : null,
        posterUrl: hasPoster ? "./media/warangal-thumb.jpg" : "./media/v2-concept-poster.jpg",
        fallbackPosterUrl: "./media/v2-concept-poster.jpg",
        contactSheetUrl: hasContact ? "./media/warangal-contact-sheet.png" : null
      },
      metrics: raw.metrics || raw.summaryMetrics || raw,
      rawReport: raw
    };
    fs.writeFileSync(outPath, JSON.stringify(normalized, null, 2));
  ' "${QA_SRC}" \
    "${REPO_DIR}/public/data/qa-v2-summary.json" \
    "${REPO_DIR}/public/media/warangal-mud-fort-v2.mp4" \
    "${REPO_DIR}/public/media/warangal-contact-sheet.png" \
    "${REPO_DIR}/public/media/warangal-thumb.jpg"
  echo "    [OK] QA report -> public/data/qa-v2-summary.json"
fi

# 5. Copy episode dual-track script + optional aligned tenglish-words.json
WORDS_JSON="${EP_DIR}/${EP_SLUG}.tenglish-words.json"
if [[ -f "${EP_JSON}" ]]; then
  node -e '
    const fs = require("fs");
    const ep = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
    const wordsPath = process.argv[2];
    const outPath = process.argv[3];
    const wordsData = fs.existsSync(wordsPath) ? JSON.parse(fs.readFileSync(wordsPath, "utf8")) : null;
    const out = {
      schemaVersion: "2.0",
      status: "published",
      episodeId: ep.id || "warangal-mud-fort-v2",
      channel: "Kota Katha",
      title: ep.title || ep.englishTitle || "How Warangal'\''s Mud Fort Outsmarted Steel Siege Engines",
      format: ep.format || "short",
      targetDurationSec: wordsData?.durationSec || ep.targetDurationSec || 60,
      twistTimeSec: wordsData?.twistTimeSec || ep.dualTrackNarration?.twistTimeSec || null,
      voiceProfile: ep.voiceProfile || { voiceId: "te-IN-MohanNeural", rate: "+10%" },
      captionStyle: { font: "Lilita One", highlightColor: "#FFD84D", strokeColor: "#030303", maxWordsPerChunk: 2 },
      dualTrackNarration: ep.dualTrackNarration || null,
      scenes: ep.scenes || null,
      tenglishWords: wordsData || null
    };
    fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  ' "${EP_JSON}" "${WORDS_JSON}" "${REPO_DIR}/public/data/warangal-script.json"
  echo "    [OK] Script -> public/data/warangal-script.json"
fi

# 6. Build and verify
echo "==> Building showcase site..."
(cd "${REPO_DIR}" && npm run build)

if [[ "${DRY_RUN}" == "true" ]]; then
  echo "==> Dry run complete (skipping git commit/push)."
  exit 0
fi

# 7. Commit & push safely (never stage secrets)
cd "${REPO_DIR}"
git add public/media public/data
if git diff --cached --quiet; then
  echo "==> No new asset changes to commit."
  exit 0
fi

git commit -m "chore(showcase): publish ${EP_SLUG} render, QA report, and script"
git push origin main
echo "==> Pushed! GitHub Pages will auto-deploy to https://kalyanganesh.github.io/LoopStudio/"
