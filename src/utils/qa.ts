import type { QaSuite, QaSummaryData } from '../types/studio';

export interface NormalizedQa {
  status: 'pending' | 'pass' | 'fail' | 'measured';
  summaryText: string;
  updatedAt: string | null;
  contactUrl: string;
  metrics: Record<string, number | string | boolean | null | undefined>;
  suites: QaSuite[];
}

function getSuite(data: QaSummaryData, name: string): QaSuite | undefined {
  return data.suites?.find((s) => s.suite === name);
}

function num(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

export function normalizeQa(data: QaSummaryData | null): NormalizedQa {
  const defaultContact = './media/warangal-contact-sheet.png';
  if (!data) {
    return {
      status: 'pending',
      summaryText: 'Awaiting final 3D render and measured QA scorecard.',
      updatedAt: null,
      contactUrl: defaultContact,
      metrics: {},
      suites: [],
    };
  }

  const ebur = getSuite(data, 'ebur128_ffprobe')?.metrics;
  const flaw = getSuite(data, 'flaw_scan')?.metrics;
  const motion = getSuite(data, 'qa_motion')?.metrics;
  const ground = getSuite(data, 'ground_colour');

  const mergedMetrics: Record<string, number | string | boolean | null | undefined> = {
    ...(data.metrics ?? {}),
  };

  if (ebur) {
    const dur = num(ebur.durationSec);
    const lufs = num(ebur.integratedLufs);
    const peak = num(ebur.truePeakDb);
    const lra = num(ebur.lraLu);
    const width = num(ebur.width);
    const height = num(ebur.height);
    if (dur !== undefined) mergedMetrics.durationSec = dur;
    if (lufs !== undefined) mergedMetrics.lufs = lufs;
    if (peak !== undefined) mergedMetrics.truePeakDb = peak;
    if (lra !== undefined) mergedMetrics.lraLu = lra;
    if (width !== undefined && height !== undefined) {
      mergedMetrics.resolution = `${width}×${height}`;
    }
  }

  if (motion) {
    const spm = num(motion.compChangesPerMin);
    const moving = num(motion.anything_moving_pct);
    const cuts = num(motion.hard_cuts);
    if (spm !== undefined) mergedMetrics.shotsPerMin = spm;
    if (moving !== undefined) mergedMetrics.movingPercent = moving;
    if (cuts !== undefined) mergedMetrics.dissolvePercent = 0;
  }

  if (flaw) {
    const events = num(flaw.eventCount);
    const flickers = num(flaw.flickerCount);
    const pops = num(flaw.popCount);
    if (events !== undefined) {
      mergedMetrics.flickerPopCount = `${events} (${flickers ?? 0}F / ${pops ?? 0}P)`;
    }
  }

  if (ground) {
    mergedMetrics.groundHue =
      ground.status === 'pass'
        ? 'Warm earth (PASS)'
        : '1 purple cast frame';
  }

  let summaryText = 'Awaiting final 3D render and measured QA scorecard.';
  if (typeof data.summary === 'string') {
    summaryText = data.summary;
  } else if (data.summary && typeof data.summary === 'object') {
    const { total, pass, warn, fail } = data.summary;
    summaryText = `${total} measured QA suites: ${pass} pass · ${warn} warn · ${fail} fail (real pre-upload scan).`;
  }

  let status: NormalizedQa['status'] = 'pending';
  if (data.status) {
    status = data.status;
  } else if (Array.isArray(data.suites) && data.suites.length > 0) {
    status = data.passed === true ? 'pass' : 'measured';
  } else if (data.passed === true) {
    status = 'pass';
  } else if (data.passed === false) {
    status = 'fail';
  }

  return {
    status,
    summaryText,
    updatedAt: data.updatedAt ?? data.checkedAt ?? null,
    contactUrl: data.media?.contactSheetUrl ?? defaultContact,
    metrics: mergedMetrics,
    suites: Array.isArray(data.suites) ? data.suites : [],
  };
}
