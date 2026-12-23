import generatedTimeline from './generatedTimeline.json';

export interface NarrationChapter {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  caption: string;
  metrics: string[];
  scrollStart: number;
  scrollEnd: number;
  videoTimestampSec: number;
}

export interface TimelineManifest {
  totalDurationSec: number;
  frameCount: number;
  framePattern: string;
  poster: string;
  extendedVideo: string;
  narratedVideo: string;
  themeAudioSrc?: string;
  speechAudioSrc?: string | null;
  chapters: NarrationChapter[];
}

export const TIMELINE = generatedTimeline as TimelineManifest;

export function getFrameUrl(frameIndexZeroBased: number, frameCount: number): string {
  const clamped = Math.max(0, Math.min(frameCount - 1, Math.round(frameIndexZeroBased)));
  const num = String(clamped + 1).padStart(3, '0');
  return `/frames/frame_${num}.webp`;
}

export function getChapterIndexForProgress(progress: number, chapters: NarrationChapter[]): number {
  for (let i = 0; i < chapters.length; i++) {
    if (progress <= chapters[i].scrollEnd || i === chapters.length - 1) {
      return i;
    }
  }
  return 0;
}
