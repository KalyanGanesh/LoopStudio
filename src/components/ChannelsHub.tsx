import { useState, type CSSProperties } from 'react';
import { Calendar, Mic, Palette, Tv } from 'lucide-react';
import type { ChannelsData } from '../types/studio';

interface ChannelsHubProps {
  data: ChannelsData | null;
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export function ChannelsHub({ data }: ChannelsHubProps) {
  const [selectedId, setSelectedId] = useState<string>('history-kingdoms');

  if (!data) {
    return (
      <section id="channels" className="section">
        <div className="container">
          <div className="section-head">
            <span className="section-eyebrow cyan">
              <Tv size={14} aria-hidden="true" /> 3 Channels Hub
            </span>
            <h2 className="section-title">Loading channel hub…</h2>
          </div>
        </div>
      </section>
    );
  }

  const active = data.channels.find((ch) => ch.id === selectedId) ?? data.channels[0];

  return (
    <section id="channels" className="section">
      <div className="container">
        <div className="section-head">
          <span className="section-eyebrow cyan">
            <Tv size={14} aria-hidden="true" />
            LoopStudio Network · 3 Channels · 9 Styles
          </span>
          <h2 className="section-title">One engine, three distinct Tenglish channels</h2>
          <p className="section-desc">
            All 9 visual style presets, voice profiles, and staggered IST prime-time slots pulled
            directly from the studio repository.
          </p>
        </div>

        <div className="channel-tabs" role="tablist" aria-label="LoopStudio channels">
          {data.channels.map((ch) => {
            const isActive = ch.id === active.id;
            return (
              <button
                key={ch.id}
                type="button"
                role="tab"
                id={`tab-${ch.id}`}
                aria-selected={isActive}
                aria-controls={`panel-${ch.id}`}
                className={`channel-tab${isActive ? ' active' : ''}`}
                style={{ '--tab-accent': ch.accentColor } as CSSProperties}
                onClick={() => setSelectedId(ch.id)}
              >
                <span className="channel-tab-top">
                  <span className="channel-tab-name">{ch.brand}</span>
                  <span className="channel-dot" aria-hidden="true" />
                </span>
                <span className="channel-tab-sub">{ch.subtitle}</span>
                <span className="channel-tab-tag">{ch.tag}</span>
              </button>
            );
          })}
        </div>

        <div
          id={`panel-${active.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${active.id}`}
          className="channel-detail-panel"
        >
          <div className="channel-overview-grid">
            <div>
              <h3
                style={{
                  margin: '0 0 0.4rem',
                  fontFamily: 'var(--font-display)',
                  fontSize: '1.55rem',
                  color: active.accentColor,
                }}
              >
                {active.brand}{' '}
                <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem', fontWeight: 500 }}>
                  · {active.subtitle}
                </span>
              </h3>
              <p style={{ margin: '0 0 0.75rem', color: 'var(--text)', fontSize: '0.98rem' }}>
                {active.role}
              </p>
              <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                {active.description}
              </p>
            </div>

            <div className="channel-meta-list">
              <div className="channel-meta-box">
                <div className="channel-meta-label">
                  <Mic size={11} style={{ display: 'inline', verticalAlign: '-1px' }} aria-hidden="true" />{' '}
                  Voice Profile
                </div>
                <div className="channel-meta-value">
                  {active.voiceProfile.voiceId}{' '}
                  <span style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
                    ({active.voiceProfile.provider})
                  </span>
                </div>
                <div className="channel-meta-note">{active.voiceProfile.v2UpgradeNote}</div>
              </div>

              <div className="channel-meta-box">
                <div className="channel-meta-label">
                  <Calendar size={11} style={{ display: 'inline', verticalAlign: '-1px' }} aria-hidden="true" />{' '}
                  Staggered Cadence ({active.cadence.timezone})
                </div>
                <div className="channel-meta-value">
                  Shorts daily {active.cadence.shortTimeIst} IST · Long{' '}
                  {active.cadence.longDays.join('/')} {active.cadence.longTimeIst} IST
                </div>
                <div className="channel-meta-note">{active.cadence.audiencePeakNote}</div>
              </div>
            </div>
          </div>

          <div>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.45rem',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.76rem',
                color: 'var(--text-muted)',
                textTransform: 'uppercase',
                letterSpacing: '0.07em',
                marginBottom: '0.85rem',
              }}
            >
              <Palette size={13} aria-hidden="true" />
              3 Visual Style Presets for {active.brand}
            </div>

            <div className="styles-grid">
              {active.styles.map((style) => {
                const isDefault = style.id === active.defaultStyleId;
                const swatches = [
                  style.palette.bg,
                  style.palette.surface,
                  style.palette.primary,
                  style.palette.secondary,
                  style.palette.accent,
                ];
                return (
                  <article key={style.id} className="style-card">
                    <div className="swatch-bar" aria-label={`${style.name} color palette`}>
                      {swatches.map((hex, i) => (
                        <div key={`${style.id}-sw-${i}`} style={{ backgroundColor: hex }} title={hex} />
                      ))}
                    </div>
                    <div className="style-card-head">
                      <h4>{style.name}</h4>
                      {isDefault && <span className="style-default-tag">Default</span>}
                    </div>
                    <p className="style-tagline">{style.tagline}</p>
                    <div className="style-specs">
                      <span className="style-spec-chip">motif: {style.sceneMotif}</span>
                      <span className="style-spec-chip">{style.typography.headingFont}</span>
                      <span className="style-spec-chip">{style.audioSignature.bgmMood}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </div>

        <div className="schedule-box">
          <div className="schedule-head">
            <h3>Weekly Release Grid — Staggered IST Prime-Time</h3>
            <span className="schedule-summary-tag">
              {data.totalWeeklySlots} weekly slots · minGap ≥ {data.minGapMinutes}m · 0 collisions
            </span>
          </div>

          <div className="schedule-days" role="region" aria-label="Weekly IST release schedule">
            {DAYS.map((day) => {
              const daySlots = data.slots.filter((s) => s.day === day);
              return (
                <div key={day} className="schedule-day-col">
                  <div className="schedule-day-name">{day}</div>
                  {daySlots.map((slot, idx) => (
                    <div key={`${day}-${slot.channelId}-${slot.format}-${idx}`} className="slot-pill">
                      <span className="slot-pill-time">{slot.timeIst}</span>
                      <span className="slot-pill-brand">
                        <span>
                          <span
                            className="slot-pill-dot"
                            style={{ backgroundColor: slot.accentColor }}
                            aria-hidden="true"
                          />
                          {slot.brand}
                        </span>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.64rem', textTransform: 'uppercase' }}>
                          {slot.format === 'short' ? 'S' : 'L'}
                        </span>
                      </span>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
