import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileText,
  Film,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import type { QaSummaryData, WarangalScriptData } from '../types/studio';
import { normalizeQa } from '../utils/qa';

interface HeroStageProps {
  qa: QaSummaryData | null;
  script: WarangalScriptData | null;
}

const DEMO_CHUNKS: { text: string; highlight: boolean }[] = [
  { text: 'Steel cannons', highlight: true },
  { text: 'mundu...', highlight: false },
  { text: 'oka rani', highlight: false },
  { text: 'solid granite', highlight: true },
  { text: 'vadilesi,', highlight: false },
  { text: 'giant matti', highlight: true },
  { text: 'goda', highlight: true },
  { text: 'kattindi!', highlight: false },
];

export function HeroStage({ qa, script }: HeroStageProps) {
  const [videoReady, setVideoReady] = useState(false);
  const [posterUrl, setPosterUrl] = useState('./media/v2-concept-poster.jpg');
  const [posterIsLive, setPosterIsLive] = useState(false);
  const [demoRunning, setDemoRunning] = useState(true);
  const [chunkIndex, setChunkIndex] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetch('./media/warangal-thumb.jpg', { method: 'HEAD' })
      .then((res) => {
        if (!cancelled && res.ok && !res.headers.get('content-type')?.includes('text/html')) {
          setPosterUrl('./media/warangal-thumb.jpg');
          setPosterIsLive(true);
        }
      })
      .catch(() => {});

    fetch('./media/warangal-mud-fort-v2.mp4', { method: 'HEAD' })
      .then((res) => {
        if (!cancelled && res.ok && res.headers.get('content-type')?.startsWith('video/')) {
          setVideoReady(true);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const previewChunks = (() => {
    const fromBeat = script?.beats?.[0]?.tenglishChunks;
    if (fromBeat && fromBeat.length > 0) return fromBeat;
    const fromWords = script?.tenglishWords?.chunks?.slice(0, 10);
    if (fromWords && fromWords.length > 0) return fromWords;
    return DEMO_CHUNKS;
  })();

  useEffect(() => {
    if (videoReady || !demoRunning) return;
    const timer = window.setInterval(() => {
      setChunkIndex((prev) => (prev + 1) % previewChunks.length);
    }, 680);
    return () => window.clearInterval(timer);
  }, [videoReady, demoRunning, previewChunks.length]);

  const activeChunk = previewChunks[chunkIndex % previewChunks.length];
  const qaMetrics = normalizeQa(qa).metrics;
  const durationLabel =
    typeof qaMetrics.durationSec === 'number'
      ? `${qaMetrics.durationSec.toFixed(0)}s`
      : `${script?.targetDurationSec ?? 60}s`;
  const wpmLabel =
    typeof qaMetrics.wpm === 'number'
      ? `${Math.round(qaMetrics.wpm)} WPM`
      : '205–235 WPM';
  const lufsLabel =
    typeof qaMetrics.lufs === 'number'
      ? `${qaMetrics.lufs.toFixed(1)} LUFS`
      : '-14 LUFS';

  return (
    <section id="showcase" className="hero">
      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="hero-channel-tag">
            <Sparkles size={14} aria-hidden="true" />
            Kota Katha · Flagship v2 Sample
          </span>

          <h1 className="hero-title">
            How Warangal&apos;s Mud Fort Outsmarted Steel Siege Engines
          </h1>

          <p className="hero-hook">
            <span className="label">Frame 0 Hook · Dual-Track Tenglish</span>
            &ldquo;Steel cannons mundu... oka rani solid granite vadilesi, giant matti goda kattindi!&rdquo;
          </p>

          <div className="hero-meta-row">
            <span className="meta-chip">
              <Film size={13} aria-hidden="true" /> 9:16 · 1080×1920 · 30fps
            </span>
            <span className="meta-chip">Inked 3D Toon</span>
            <span className="meta-chip">Lilita One #FFD84D</span>
            <span className="meta-chip">12ms Twist Dead-Stop</span>
          </div>

          <div className="hero-actions">
            <a className="btn btn-primary" href="#qa">
              <ShieldCheck size={17} aria-hidden="true" />
              Inspect QA Scorecard
            </a>
            <a className="btn btn-secondary" href="#script">
              <FileText size={17} aria-hidden="true" />
              Review Tenglish Script
            </a>
            <a className="btn btn-ghost" href="#channels">
              Explore 3 Channels
            </a>
          </div>

          <div className="hero-stats" aria-label="Target production metrics">
            <div>
              <div className="hero-stat-val">{durationLabel}</div>
              <div className="hero-stat-label">6-Beat Loop Story</div>
            </div>
            <div>
              <div className="hero-stat-val">{wpmLabel}</div>
              <div className="hero-stat-label">Fast Storyteller Pace</div>
            </div>
            <div>
              <div className="hero-stat-val">{lufsLabel}</div>
              <div className="hero-stat-label">Broadcast Master</div>
            </div>
          </div>
        </div>

        <div className="video-stage-wrap">
          <div className="video-stage">
            {videoReady ? (
              <video
                controls
                playsInline
                preload="metadata"
                poster={posterUrl}
                aria-label="Kota Katha sample Short: How Warangal's Mud Fort Outsmarted Steel Siege Engines"
              >
                <source src="./media/warangal-mud-fort-v2.mp4" type="video/mp4" />
                Your browser does not support HTML5 video playback.
              </video>
            ) : (
              <>
                <img
                  src={posterUrl}
                  alt="Warangal Mud Fort v2 inked 3D cartoon style preview showing Rani Rudrama Devi, the thick mud rampart absorbing a cannonball, and the Kala Thoranam archway."
                  className="stage-poster"
                  loading="eager"
                />
                <div className="stage-overlay">
                  <div className="stage-top-badge">
                    <Clock size={13} aria-hidden="true" />
                    {posterIsLive ? 'Final Poster Ready' : 'v2 Look Preview'}
                  </div>

                  <div>
                    <div className="caption-demo-box" aria-live="off">
                      <span
                        key={`${chunkIndex}-${activeChunk.text}`}
                        className={`caption-pop${activeChunk.highlight ? ' highlight' : ''}`}
                      >
                        {activeChunk.text}
                      </span>
                    </div>

                    <div className="stage-pending-card">
                      <p className="stage-pending-title">
                        <Clock size={15} aria-hidden="true" />
                        Render in progress — preview coming live!
                      </p>
                      <p className="stage-pending-desc">
                        The HTML5 video player is wired to{' '}
                        <code>./media/warangal-mud-fort-v2.mp4</code> and switches on automatically once pushed via{' '}
                        <code>scripts/publish-sample.sh</code>.
                      </p>
                      <div className="stage-shimmer-bar" aria-hidden="true" />
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="stage-caption-bar">
            <span>
              {videoReady ? (
                <>
                  <CheckCircle2
                    size={13}
                    style={{ display: 'inline', verticalAlign: '-2px', color: 'var(--pass)' }}
                    aria-hidden="true"
                  />{' '}
                  Live MP4 loaded
                </>
              ) : (
                'Showing concept frame & live caption cadence'
              )}
            </span>
            {!videoReady && (
              <button
                type="button"
                className="stage-toggle-btn"
                onClick={() => setDemoRunning((v) => !v)}
              >
                {demoRunning ? <Pause size={12} aria-hidden="true" /> : <Play size={12} aria-hidden="true" />}
                {demoRunning ? 'Pause captions' : 'Play captions'}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
