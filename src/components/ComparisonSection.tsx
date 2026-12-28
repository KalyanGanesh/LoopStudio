import { useEffect, useState } from 'react';
import { ArrowUpRight, Layers } from 'lucide-react';

const COMPARE_ROWS = [
  {
    dimension: 'Visual World',
    v1: 'Dark bronze abstract monolith & flat geometric shapes',
    v2: 'Bright golden-hour inked 3D Warangal fort, mud rampart, Kala Thoranam, moat & siege camp',
  },
  {
    dimension: 'Lighting & Colour',
    v1: 'Low-luminance obsidian shadows with limited chroma',
    v2: 'Sunlit Neutral tone mapping, L50 ≥ 52, warm highlights vs cool violet-blue shadows',
  },
  {
    dimension: 'Characters & Props',
    v1: 'Static vector backdrop with no animated actors',
    v2: 'Expressive 2.5D/3D inked characters with IK walk cycles, blinks, 9-shape lip-sync & impact craters',
  },
  {
    dimension: 'Captions & Script',
    v1: 'Formal Telugu script in dense multi-word caption strips',
    v2: 'Dual-track: native Telugu TTS + HUGE 1–2 word Romanized Tenglish (Lilita One, #FFD84D highlights)',
  },
  {
    dimension: 'Story Structure',
    v1: 'Expository historical overview with slow intro',
    v2: '6-beat twist arc (Hook → Setup → Mocker → 3× Escalation → Pillow Analogy → Twist Loop)',
  },
  {
    dimension: 'Audio Signature',
    v1: 'Ambient tanpura bed, ~140 WPM calm read',
    v2: '205–235 WPM energetic voice, tightened pauses < 0.5s, 10 toon SFX, 12ms twist dead-stop',
  },
];

export function ComparisonSection() {
  const [v2Thumb, setV2Thumb] = useState('./media/v2-concept-poster.jpg');
  const [isRenderedThumb, setIsRenderedThumb] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch('./media/warangal-thumb.jpg', { method: 'HEAD' })
      .then((res) => {
        if (!cancelled && res.ok && !res.headers.get('content-type')?.includes('text/html')) {
          setV2Thumb('./media/warangal-thumb.jpg');
          setIsRenderedThumb(true);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section id="upgrade" className="section-tight">
      <div className="container">
        <div className="section-head">
          <span className="section-eyebrow">
            <Layers size={14} aria-hidden="true" />
            v1 → v2 Engine Leap
          </span>
          <h2 className="section-title">From dark monolith cards to inked 3D toon storytelling</h2>
          <p className="section-desc">
            Side-by-side look at our v1 baseline thumbnail (<code>yuga-short-001-rudrama-devi</code>)
            versus the bright, character-driven LoopStudio v2 visual language.
          </p>
        </div>

        <div className="compare-card">
          <div className="compare-visuals">
            <div className="compare-pane">
              <div className="compare-frame">
                <img
                  src="./media/v1-yuga-thumb.png"
                  alt="v1 YUGA thumbnail showing dark bronze background with formal Telugu title and minimal geometric outline."
                  loading="lazy"
                />
                <span className="compare-badge">v1 · Legacy KALA</span>
              </div>
              <h3>Abstract bronze card (v1)</h3>
              <p>
                Clean Telugu typography and QA-passing pipeline, but dark, static, and formal for
                fast-scrolling Shorts audiences.
              </p>
            </div>

            <div className="compare-pane">
              <div className="compare-frame portrait-focus">
                <img
                  src={v2Thumb}
                  alt="v2 Kota Katha inked 3D cartoon style frame featuring Warangal mud rampart, Rani Rudrama Devi, cannonball absorption, and sunlit Kakatiya Kala Thoranam."
                  loading="lazy"
                />
                <span className="compare-badge v2">
                  <ArrowUpRight size={12} style={{ display: 'inline', verticalAlign: '-1px' }} aria-hidden="true" />{' '}
                  {isRenderedThumb ? 'v2 · Rendered Frame' : 'v2 · Inked 3D Style Target'}
                </span>
              </div>
              <h3>Inked 3D cartoon cinema (v2)</h3>
              <p>
                Bright golden-hour toon world, plum-ink outlines, expressive characters, everyday
                pillow-vs-brick analogy, and crisp Tenglish pop captions.
              </p>
            </div>
          </div>

          <div className="table-scroll">
            <table className="compare-table">
              <thead>
                <tr>
                  <th scope="col">Dimension</th>
                  <th scope="col">v1 Baseline (KALA)</th>
                  <th scope="col">v2 Upgrade (LoopStudio)</th>
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.dimension}>
                    <td className="dim-col">{row.dimension}</td>
                    <td className="v1-col">{row.v1}</td>
                    <td className="v2-col">{row.v2}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
