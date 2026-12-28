import { useMemo, useState } from 'react';
import { Clapperboard, FileText, VolumeX } from 'lucide-react';
import type { ScriptBeat, WarangalScriptData } from '../types/studio';

interface ScriptInspectorProps {
  data: WarangalScriptData | null;
}

type ViewFilter = 'all' | 'highlights';

function normalizeBeats(data: WarangalScriptData): ScriptBeat[] {
  if (data.beats && data.beats.length > 0) return data.beats;
  if (data.dualTrackNarration?.beats && data.dualTrackNarration.beats.length > 0) {
    return data.dualTrackNarration.beats;
  }

  // Fallback for published episode JSONs structured with scenes[] or flat dualTrackNarration
  if (data.scenes && data.scenes.length > 0) {
    const allChunks =
      data.tenglishWords?.chunks ?? data.dualTrackNarration?.captionChunks ?? [];
    return data.scenes.map((scene, idx) => {
      const start = scene.startSec ?? 0;
      const end = scene.endSec ?? start + (scene.durationSec ?? 0);
      const chunks =
        allChunks.length > 0 && end > start
          ? allChunks.filter((c) => (c.startSec ?? 0) >= start - 0.1 && (c.startSec ?? 0) < end + 0.1)
          : scene.tenglishText
            ? scene.tenglishText.split(/\s+/).map((w) => ({ text: w, highlight: false }))
            : [];
      return {
        id: scene.id ?? `scene-${idx + 1}`,
        beatLabel: scene.label ?? `Scene ${idx + 1}`,
        timeRange: end > start ? `${start.toFixed(1)}s – ${end.toFixed(1)}s` : `Beat ${idx + 1}`,
        isTwist: idx === data.scenes!.length - 1,
        ttsText: scene.ttsText ?? scene.narrationTelugu ?? '',
        tenglishChunks: chunks,
      };
    });
  }

  if (data.dualTrackNarration?.ttsText) {
    return [
      {
        id: 'full-script',
        beatLabel: 'Full Narration',
        timeRange: `0:00 – ${Math.round(data.targetDurationSec)}s`,
        isTwist: false,
        ttsText: data.dualTrackNarration.ttsText,
        tenglishChunks:
          data.tenglishWords?.chunks ??
          data.dualTrackNarration.captionChunks ??
          (data.dualTrackNarration.tenglishTokens ?? []).map((t) => ({
            text: t.token,
            highlight: t.highlight,
          })),
      },
    ];
  }

  return [];
}

export function ScriptInspector({ data }: ScriptInspectorProps) {
  const [filter, setFilter] = useState<ViewFilter>('all');

  const beats = useMemo(() => (data ? normalizeBeats(data) : []), [data]);

  return (
    <section id="script" className="section">
      <div className="container">
        <div className="section-head">
          <span className="section-eyebrow">
            <FileText size={14} aria-hidden="true" />
            Dual-Track Tenglish Script Inspector
          </span>
          <h2 className="section-title">Native Telugu TTS + Romanized #FFD84D Pop Captions</h2>
          <p className="section-desc">
            Reads <code>./data/warangal-script.json</code>. Spoken audio uses natural Telugu script
            so <code>te-IN-MohanNeural</code> nails pronunciation; screen captions display punchy
            1–2 word Romanized Tenglish chunks in <strong>Lilita One</strong>.
          </p>
        </div>

        <div className="script-toolbar">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.55rem' }}>
            <span
              className={`qa-status-badge ${data?.status === 'published' ? 'pass' : 'pending'}`}
            >
              {data?.status === 'published' ? 'Published Aligned Script' : 'Preview Draft Blueprint'}
            </span>
            {data?.voiceProfile && (
              <span className="meta-chip">
                {data.voiceProfile.voiceId} · {data.voiceProfile.rate}
              </span>
            )}
            {data?.twistTimeSec != null && (
              <span className="meta-chip">
                <VolumeX size={12} aria-hidden="true" /> Twist dead-stop @ {data.twistTimeSec}s
              </span>
            )}
          </div>

          <div className="script-filter-group" role="group" aria-label="Caption filter">
            <button
              type="button"
              className={`script-filter-btn${filter === 'all' ? ' active' : ''}`}
              onClick={() => setFilter('all')}
              aria-pressed={filter === 'all'}
            >
              All Chunks
            </button>
            <button
              type="button"
              className={`script-filter-btn${filter === 'highlights' ? ' active' : ''}`}
              onClick={() => setFilter('highlights')}
              aria-pressed={filter === 'highlights'}
            >
              #FFD84D Highlights Only
            </button>
          </div>
        </div>

        <div className="beats-list">
          {beats.map((beat) => {
            const visibleChunks =
              filter === 'highlights'
                ? beat.tenglishChunks.filter((c) => c.highlight)
                : beat.tenglishChunks;

            return (
              <article key={beat.id} className={`beat-card${beat.isTwist ? ' twist' : ''}`}>
                <div className="beat-header">
                  <div className="beat-title-row">
                    <span className="beat-label">{beat.beatLabel}</span>
                    {beat.isTwist && (
                      <span className="beat-twist-badge">12ms Music Dead-Stop</span>
                    )}
                  </div>
                  <span className="beat-time">{beat.timeRange}</span>
                </div>

                {beat.visualCue && (
                  <p className="beat-visual-cue">
                    <Clapperboard size={14} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                    <span>{beat.visualCue}</span>
                  </p>
                )}

                <div className="dual-track-grid">
                  <div className="track-pane">
                    <div className="track-pane-label">
                      <span>Telugu TTS Track (ttsText)</span>
                      <span>Audio Pronounced</span>
                    </div>
                    <p className="telugu-line">{beat.ttsText}</p>
                  </div>

                  <div className="track-pane">
                    <div className="track-pane-label">
                      <span>Tenglish Caption Track</span>
                      <span style={{ color: 'var(--caption-yellow)' }}>#FFD84D Key Hits</span>
                    </div>
                    <div className="tenglish-chunks">
                      {visibleChunks.map((chunk, idx) => (
                        <span
                          key={`${beat.id}-c-${idx}`}
                          className={`chunk-chip${chunk.highlight ? ' hl' : ''}`}
                        >
                          {chunk.text}
                          {typeof chunk.startSec === 'number' && (
                            <span className="chunk-chip-time">{chunk.startSec.toFixed(1)}s</span>
                          )}
                        </span>
                      ))}
                      {visibleChunks.length === 0 && (
                        <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                          No highlighted chunks in this beat.
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
