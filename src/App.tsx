import { useEffect, useState } from 'react';
import { Clapperboard, ExternalLink, Flag } from 'lucide-react';
import { ChannelsHub } from './components/ChannelsHub';
import { ComparisonSection } from './components/ComparisonSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeroStage } from './components/HeroStage';
import { LiveCatalog } from './components/LiveCatalog';
import { QaScorecard } from './components/QaScorecard';
import { ScriptInspector } from './components/ScriptInspector';
import type {
  ChannelsData,
  PublishedCatalogData,
  QaSummaryData,
  WarangalScriptData,
} from './types/studio';

export function App() {
  const [channelsData, setChannelsData] = useState<ChannelsData | null>(null);
  const [catalogData, setCatalogData] = useState<PublishedCatalogData | null>(null);
  const [qaData, setQaData] = useState<QaSummaryData | null>(null);
  const [scriptData, setScriptData] = useState<WarangalScriptData | null>(null);

  useEffect(() => {
    fetch('./data/channels-styles.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((json: ChannelsData | null) => {
        if (json) setChannelsData(json);
      })
      .catch(() => {});

    fetch('./data/published-catalog.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((json: PublishedCatalogData | null) => {
        if (json) setCatalogData(json);
      })
      .catch(() => {});

    fetch('./data/qa-v2-summary.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((json: QaSummaryData | null) => {
        if (json) setQaData(json);
      })
      .catch(() => {});

    fetch('./data/warangal-script.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((json: WarangalScriptData | null) => {
        if (json) setScriptData(json);
      })
      .catch(() => {});
  }, []);

  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <a href="#showcase" className="brand-mark" aria-label="LoopStudio home">
            <span className="brand-glyph" aria-hidden="true">
              <Clapperboard size={18} />
            </span>
            <span>LoopStudio</span>
            <span className="brand-sub">Tenglish Toon Studio</span>
          </a>

          <nav className="nav-links" aria-label="Primary sections">
            <a href="#showcase">Sample</a>
            <a href="#live">Live</a>
            <a href="#upgrade">v1 vs v2</a>
            <a href="#channels">Channels</a>
            <a href="#qa">QA Gate</a>
            <a href="#script">Script</a>
          </nav>
        </div>
      </header>

      <div className="gate-banner" role="region" aria-label="Network rollout status">
        <div className="container gate-banner-inner">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.6rem 0.9rem' }}>
            <span className="gate-step-label">
              <Flag size={14} aria-hidden="true" />
              Live Auto-Publish
            </span>
            <p className="gate-text">
              <strong>Kota Katha</strong> &amp; <strong>AtomAdda</strong> active on daily{' '}
              <strong>09:00 IST</strong> public YouTube pipeline ·{' '}
              <strong>Sylicon Bytes</strong> drop-in pending.
            </p>
          </div>
          <a
            className="gate-link"
            href="https://github.com/KalyanGanesh/LoopStudio"
            target="_blank"
            rel="noreferrer"
          >
            GitHub <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
      </div>

      <ErrorBoundary>
        <main>
          <HeroStage qa={qaData} script={scriptData} />
          <LiveCatalog data={catalogData} />
          <ComparisonSection />
          <ChannelsHub data={channelsData} />
          <QaScorecard data={qaData} />
          <ScriptInspector data={scriptData} />
        </main>
      </ErrorBoundary>

      <footer className="footer">
        <div className="container footer-inner">
          <div>
            <strong>LoopStudio</strong> · Kota Katha · AtomAdda · Sylicon Bytes
          </div>
          <div className="footer-links">
            <a
              href="https://github.com/KalyanGanesh/LoopStudio"
              target="_blank"
              rel="noreferrer"
            >
              Source Repo
            </a>
            <a href="#live">Live Catalog</a>
            <a href="#qa">QA Schema</a>
            <a href="#script">Dual-Track Script</a>
          </div>
        </div>
      </footer>
    </>
  );
}

export default App;
