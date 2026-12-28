export interface StylePalette {
  bg: string;
  bgAlt: string;
  surface: string;
  primary: string;
  secondary: string;
  accent: string;
  text: string;
  muted: string;
  glow: string;
}

export interface StylePreset {
  id: string;
  name: string;
  tagline: string;
  description: string;
  sceneMotif: string;
  palette: StylePalette;
  typography: {
    headingFont: string;
    bodyFont: string;
    captionFont: string;
    accentFont: string;
    weightHeading: number;
    lineHeight: number;
  };
  audioSignature: {
    bgmMood: string;
    bgmTrackId: string;
    sfxPalette: string[];
  };
  lightingMood: string;
}

export interface ChannelInfo {
  id: string;
  brand: string;
  legacyBrand: string;
  subtitle: string;
  accentColor: string;
  secondaryAccent: string;
  tag: string;
  role: string;
  brandTelugu: string;
  description: string;
  niche: string;
  defaultStyleId: string;
  voiceProfile: {
    provider: string;
    voiceId: string;
    rate: string;
    pitch: string;
    v2UpgradeNote: string;
    fallbackChain: string[];
  };
  cadence: {
    timezone: string;
    shortDays: string[];
    shortTimeIst: string;
    longDays: string[];
    longTimeIst: string;
    audiencePeakNote: string;
  };
  series: {
    id: string;
    nameEnglish: string;
    format: string;
    plannedEpisodes: number;
  }[];
  styles: StylePreset[];
}

export interface ScheduleSlot {
  day: string;
  dayIndex: number;
  timeIst: string;
  format: 'short' | 'long';
  channelId: string;
  brand: string;
  accentColor: string;
}

export interface ChannelsData {
  network: string;
  githubRepo: string;
  timezone: string;
  minGapMinutes: number;
  totalWeeklySlots: number;
  channels: ChannelInfo[];
  slots: ScheduleSlot[];
}

export interface QaSummaryData {
  schemaVersion: string;
  status: 'pending' | 'pass' | 'fail' | 'measured';
  episodeId: string;
  channel: string;
  updatedAt: string | null;
  passed: boolean | null;
  summary: string;
  media: {
    videoUrl: string | null;
    posterUrl: string | null;
    fallbackPosterUrl?: string | null;
    contactSheetUrl: string | null;
  };
  metrics: Record<string, number | string | boolean | null | undefined>;
  targets?: Record<string, string>;
  checks?: { name: string; status: string; value?: string; target?: string; note?: string }[];
  rawReport?: Record<string, unknown>;
}

export interface TenglishChunk {
  text: string;
  highlight?: boolean;
  startSec?: number;
  endSec?: number;
  words?: string[];
}

export interface ScriptBeat {
  id: string;
  beatLabel: string;
  timeRange: string;
  isTwist?: boolean;
  visualCue?: string;
  ttsText: string;
  tenglishChunks: TenglishChunk[];
}

export interface WarangalScriptData {
  schemaVersion: string;
  status: 'draft-preview' | 'published';
  episodeId: string;
  channel: string;
  title: string;
  format: string;
  targetDurationSec: number;
  twistTimeSec: number | null;
  voiceProfile: {
    voiceId: string;
    rate: string;
    targetWpm?: string;
  };
  captionStyle: {
    font: string;
    highlightColor: string;
    strokeColor: string;
    maxWordsPerChunk: number;
  };
  note?: string;
  beats?: ScriptBeat[];
  dualTrackNarration?: {
    ttsText?: string;
    tenglishTokens?: { token: string; highlight?: boolean }[];
    captionChunks?: TenglishChunk[];
    beats?: ScriptBeat[];
  } | null;
  scenes?: {
    id?: string;
    label?: string;
    narrationTelugu?: string;
    ttsText?: string;
    tenglishText?: string;
    startSec?: number;
    endSec?: number;
    durationSec?: number;
  }[] | null;
  tenglishWords?: {
    durationSec?: number;
    twistTimeSec?: number;
    chunks?: TenglishChunk[];
  } | null;
}
