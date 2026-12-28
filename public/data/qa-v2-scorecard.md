# LoopStudio v2 Post-Flight QA Scorecard

- **Video:** `/home/antigravity/telugu-studio/channels/history-kingdoms/episodes/warangal-mud-fort-v2/warangal-mud-fort-v2.mp4`
- **Silent Master (flaw_scan):** `/home/antigravity/telugu-studio/channels/history-kingdoms/episodes/warangal-mud-fort-v2/warangal-mud-fort-v2.silent.mp4`
- **Checked At:** `2026-12-28T13:30:11.948201+00:00`
- **Overall Verdict:** **FAIL**

## Suite Summary

| Suite | Status | Notes |
|---|---|---|
| `ebur128_ffprobe` | **PASS** |  |
| `flaw_scan` | **FAIL** | 176 event(s) (139 flicker, 37 pop); inspect flaw_XX.jpg |
| `qa_motion` | **FAIL** | 6/7 motion target(s) failed |
| `smooth_camera` | **FAIL** | FAIL: 29 shakes; 18 sudden zooms; dead camera for 14 f; 9 moves with more than one speed peak (stop-go): make each move one bell |
| `still_frame` | **FAIL** | FAILS 50 window(s) below floor |
| `ground_colour` | **FAIL** | GROUND FAILS 1 (sunlit ground must be warm sand or gold; only shadows lean violet) |
| `ricks_clips_checker` | **WARN** | skipped via --skip-ricks-bench |

## Audio / Media / Sync (`ebur128` + `ffprobe`)

| Check | Status | Measured | Target |
|---|---|---|---|
| `media.resolution` | **PASS** | `1080x1920` | `1080x1920 (9:16)` |
| `audio.lufs` | **PASS** | `-14.0` | `-14 ± 1 LUFS (-15..-13)` |
| `audio.true_peak` | **PASS** | `-1.2` | `<= -1.0 dBTP` |
| `audio.lra` | **PASS** | `0.9` | `<= 3.5 LU` |
| `audio.format` | **PASS** | `48000 Hz, 2 ch` | `48000 Hz, 2 ch` |
| `sync.av_drift` | **PASS** | `16.7` | `< 200 ms` |
| `media.black_frames` | **PASS** | `0` | `0 segments` |

## Motion Gate (`qa_motion`)

| Metric | Status | Measured | Target |
|---|---|---|---|
| `qa_motion.anything_moving_pct` | **FAIL** | `87.65` | `>= 95.0` |
| `qa_motion.local_moving_pct` | **FAIL** | `75.53` | `>= 91.0` |
| `qa_motion.dead_frames_pct` | **FAIL** | `12.35` | `<= 4.5` |
| `qa_motion.longest_dead_sec` | **PASS** | `0.6` | `<= 0.7` |
| `qa_motion.avg_moving_area_pct` | **FAIL** | `21.68` | `>= 30.0` |
| `qa_motion.comp_change_every_s` | **FAIL** | `2.97` | `<= 2.2` |
| `qa_motion.hard_cuts` | **FAIL** | `10.0` | `<= 2.0` |

Full benchmark report (when enabled): `/home/antigravity/telugu-studio/channels/history-kingdoms/episodes/warangal-mud-fort-v2/qa-v2/ricks_bench/report.md`
