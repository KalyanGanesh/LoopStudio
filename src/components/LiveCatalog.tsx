import { Clock, ExternalLink, Radio, Youtube } from 'lucide-react';
import type { PublishedCatalogData } from '../types/studio';

interface LiveCatalogProps {
  data: PublishedCatalogData | null;
}

const DAY_ORDER = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function formatPublishedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'Asia/Kolkata',
  });
}

function getChannelAccent(channel: string): string {
  if (channel.toLowerCase().includes('atom')) return 'var(--cyan)';
  if (channel.toLowerCase().includes('sylicon')) return 'var(--emerald)';
  return 'var(--gold)';
}

export function LiveCatalog({ data }: LiveCatalogProps) {
  const published = data?.published ?? [];
  const activeSchedule = data?.activeSchedule;
  const updatedLabel = data?.updatedAt
    ? new Date(data.updatedAt).toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'Asia/Kolkata',
      })
    : null;

  return (
    <section id="live" className="section">
      <div className="container">
        <div className="section-head">
          <span className="section-eyebrow emerald">
            <Radio size={14} aria-hidden="true" />
            Live Published Catalog &amp; Active IST Schedule
          </span>
          <h2 className="section-title">Daily automated uploads on YouTube</h2>
          <p className="section-desc">
            Reads <code>./data/published-catalog.json</code> live. Updated automatically after each
            daily <code>09:00 IST</code> production run with public-only YouTube links.
          </p>
        </div>

        <div className="qa-status-banner">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.65rem' }}>
            <span className="qa-status-badge pass">
              <Youtube size={14} aria-hidden="true" />
              {published.length} Live Video{published.length === 1 ? '' : 's'}
            </span>
            {activeSchedule && (
              <span className="meta-chip">
                <Clock size={12} aria-hidden="true" />
                {activeSchedule.mode} · Shorts {activeSchedule.slotIST} IST
                {activeSchedule.longFormIST ? ` · Long ${activeSchedule.longFormIST} IST` : ''}
              </span>
            )}
            {activeSchedule?.upcomingChannel && (
              <span className="meta-chip">{activeSchedule.upcomingChannel}</span>
            )}
          </div>
          {updatedLabel && (
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Synced {updatedLabel} IST
            </span>
          )}
        </div>

        {activeSchedule && (
          <div className="live-schedule-strip" role="region" aria-label="Active daily IST channel rotation">
            {DAY_ORDER.map((day) => {
              const entry = activeSchedule.days[day] ?? '—';
              const accent = getChannelAccent(entry);
              return (
                <div key={day} className="live-day-card">
                  <span className="live-day-name">{day}</span>
                  <span className="live-day-channel">
                    <span
                      className="slot-pill-dot"
                      style={{ backgroundColor: accent }}
                      aria-hidden="true"
                    />
                    {entry.replace(/\s*\(@[^)]+\)/, '')}
                  </span>
                  <span className="live-day-handle">
                    {entry.match(/@[a-z0-9-]+/i)?.[0] ?? activeSchedule.slotIST}
                  </span>
                </div>
              );
            })}
          </div>
        )}

        <div
          tabIndex={0}
          role="region"
          aria-labelledby="published-catalog-caption"
          className="table-wrapper"
        >
          <table className="published-table">
            <caption id="published-catalog-caption" className="sr-only">
              Published public YouTube videos synced from LoopStudio
            </caption>
            <thead>
              <tr>
                <th scope="col">Title</th>
                <th scope="col">Channel</th>
                <th scope="col">Format</th>
                <th scope="col">Length</th>
                <th scope="col">Shots</th>
                <th scope="col">Published (IST)</th>
                <th scope="col">Watch</th>
              </tr>
            </thead>
            <tbody>
              {published.length > 0 ? (
                published.map((video) => (
                  <tr key={video.id}>
                    <th scope="row">{video.title}</th>
                    <td>
                      <span className="live-channel-cell">
                        <span
                          className="slot-pill-dot"
                          style={{ backgroundColor: getChannelAccent(video.channel) }}
                          aria-hidden="true"
                        />
                        <span>{video.channel}</span>
                        <span className="live-handle-muted">{video.handle}</span>
                      </span>
                    </td>
                    <td>
                      <span className="style-spec-chip">{video.format.toUpperCase()}</span>
                    </td>
                    <td className="mono-cell">{video.durationSec.toFixed(1)}s</td>
                    <td className="mono-cell">{video.shots ?? '—'}</td>
                    <td className="mono-cell">{formatPublishedDate(video.publishedAt)}</td>
                    <td>
                      <a
                        className="live-watch-link"
                        href={video.youtubeUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        YouTube <ExternalLink size={12} aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <th scope="row">No public uploads synced yet</th>
                  <td colSpan={6} style={{ color: 'var(--text-muted)' }}>
                    Daily automation updates <code>./data/published-catalog.json</code> automatically.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
