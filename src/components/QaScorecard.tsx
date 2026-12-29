import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  ImageIcon,
  Maximize2,
  ShieldCheck,
  X,
} from 'lucide-react';
import type { QaSummaryData } from '../types/studio';
import { normalizeQa } from '../utils/qa';

interface QaScorecardProps {
  data: QaSummaryData | null;
}

interface MetricSpec {
  key: string;
  label: string;
  target: string;
  format?: (val: number | string | boolean) => string;
}

const METRIC_SPECS: MetricSpec[] = [
  { key: 'resolution', label: 'Resolution', target: '1080×1920 (9:16)' },
  { key: 'durationSec', label: 'Duration', target: 'Story-based', format: (v) => `${Number(v).toFixed(2)}s` },
  { key: 'shotsPerMin', label: 'Shots / min', target: '15–35' },
  { key: 'dissolvePercent', label: 'Dissolve %', target: '0% (hard/motion cuts)', format: (v) => `${v}%` },
  { key: 'movingPercent', label: 'Moving %', target: '>= 92%', format: (v) => `${v}%` },
  { key: 'lufs', label: 'Loudness (LUFS)', target: '-14 ± 1 LUFS', format: (v) => `${Number(v).toFixed(1)} LUFS` },
  { key: 'truePeakDb', label: 'True Peak', target: '<= -1.0 dBTP', format: (v) => `${Number(v).toFixed(1)} dBTP` },
  { key: 'lraLu', label: 'Loudness Range', target: '<= 3.5 LU', format: (v) => `${Number(v).toFixed(1)} LU` },
  { key: 'flickerPopCount', label: 'Flicker / Pop Scan', target: '0 defects' },
  { key: 'groundHue', label: 'Ground Hue', target: 'Warm earth (no pink/grey cast)' },
];

export function QaScorecard({ data }: QaScorecardProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [contactSheetReady, setContactSheetReady] = useState(false);

  const normalized = useMemo(() => normalizeQa(data), [data]);
  const contactUrl = normalized.contactUrl;

  useEffect(() => {
    let cancelled = false;
    fetch(contactUrl, { method: 'HEAD' })
      .then((res) => {
        if (!cancelled && res.ok && res.headers.get('content-type')?.startsWith('image/')) {
          setContactSheetReady(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [contactUrl]);

  // Fallback light-dismiss for browsers lacking HTMLDialogElement.prototype.closedBy (per Modern Web Guidance)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    const handleClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    };

    dialog.addEventListener('click', handleClick);
    return () => dialog.removeEventListener('click', handleClick);
  }, []);

  const status = normalized.status;
  const badgeClass = status === 'pass' ? 'pass' : status === 'fail' ? 'fail' : 'pending';
  const statusLabel =
    status === 'pass'
      ? 'QA Passed'
      : status === 'fail'
        ? 'QA Blocked'
        : status === 'measured'
          ? 'Measured'
          : 'Awaiting Render';

  return (
    <section id="qa" className="section">
      <div className="container">
        <div className="section-head">
          <span className="section-eyebrow emerald">
            <ShieldCheck size={14} aria-hidden="true" />
            Measured QA Scorecard
          </span>
          <h2 className="section-title">Fail-closed quality gate before every upload</h2>
          <p className="section-desc">
            Reads <code>./data/qa-v2-summary.json</code> live. Tracks visual resolution, motion
            cadence, broadcast loudness, flicker scan, and ground colour cast.
          </p>
        </div>

        <div className="qa-status-banner">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.75rem' }}>
            <span className={`qa-status-badge ${badgeClass}`}>
              {status === 'pass' ? (
                <CheckCircle2 size={14} aria-hidden="true" />
              ) : status === 'fail' ? (
                <AlertTriangle size={14} aria-hidden="true" />
              ) : (
                <Clock size={14} aria-hidden="true" />
              )}
              {statusLabel}
            </span>
            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {normalized.summaryText}
            </span>
          </div>
          {normalized.updatedAt && (
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              Updated {new Date(normalized.updatedAt).toLocaleString()}
            </span>
          )}
        </div>

        <div className="qa-grid">
          <div>
            <div className="metrics-grid">
              {METRIC_SPECS.map((spec) => {
                const rawVal = normalized.metrics[spec.key];
                const hasValue = rawVal !== null && rawVal !== undefined && rawVal !== '';
                const formatted = hasValue
                  ? spec.format
                    ? spec.format(rawVal)
                    : String(rawVal)
                  : 'Pending';

                return (
                  <div key={spec.key} className="metric-card">
                    <div className="metric-label">
                      <span>{spec.label}</span>
                    </div>
                    <div className={`metric-value${hasValue ? '' : ' pending'}`}>{formatted}</div>
                    <div className="metric-target">Target: {spec.target}</div>
                  </div>
                );
              })}
            </div>

            {normalized.suites.length > 0 && (
              <div className="qa-suites-list" aria-label="Measured QA suite results">
                {normalized.suites.map((suite) => (
                  <div key={suite.suite} className="qa-suite-row">
                    <span className="qa-suite-name">{suite.suite}</span>
                    <span className={`qa-suite-pill ${suite.status}`}>{suite.status}</span>
                    <span className="qa-suite-note">{suite.note ?? ''}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="contact-sheet-card">
            <h3>Frame Contact Sheet</h3>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Visual strip sampled across the final MP4 to verify ink lines, Telugu/Tenglish
              readability, safe zones, and zero end-card bleed.
            </p>

            {contactSheetReady ? (
              <button
                type="button"
                className="contact-sheet-btn"
                onClick={() => dialogRef.current?.showModal()}
                aria-label="Open full-resolution QA contact sheet lightbox"
              >
                <img
                  src={contactUrl}
                  alt="Sampled frame contact sheet for Warangal Mud Fort v2 Short."
                  loading="lazy"
                />
                <span className="contact-sheet-zoom">
                  <Maximize2 size={12} aria-hidden="true" /> Zoom Sheet
                </span>
              </button>
            ) : (
              <div className="contact-sheet-btn" style={{ cursor: 'default' }}>
                <div className="contact-sheet-pending">
                  <ImageIcon size={28} aria-hidden="true" />
                  <span>
                    Contact sheet will appear here automatically once{' '}
                    <code>qa-contact-sheet.png</code> is published.
                  </span>
                </div>
              </div>
            )}

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '0.4rem',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.7rem',
                color: 'var(--text-muted)',
              }}
            >
              <span className="style-spec-chip">source: ./data/qa-v2-summary.json</span>
              <span className="style-spec-chip">font: Lilita One</span>
            </div>
          </div>
        </div>
      </div>

      {/* Native modal dialog lightbox */}
      <dialog
        ref={dialogRef}
        id="contact-sheet-lightbox"
        className="lightbox"
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="lightbox-title"
      >
        <div className="lightbox-header">
          <h1 id="lightbox-title">Warangal Mud Fort v2 — QA Contact Sheet</h1>
          <form method="dialog">
            <button type="submit" className="lightbox-close" autoFocus>
              <X size={15} aria-hidden="true" /> Close
            </button>
          </form>
        </div>
        <div className="lightbox-body">
          <img src={contactUrl} alt="Full-size QA frame contact sheet for Warangal Mud Fort v2." />
        </div>
      </dialog>
    </section>
  );
}
