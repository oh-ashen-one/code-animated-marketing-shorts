import rawTimeline from "../../words.json";

export interface StampSpec {
  label: string;
  kind: "fact_check" | "true" | "misleading";
  triggerFrame: number;
  triggerSec: number;
}

export interface BeatSpec {
  id: string;
  set: "market" | "courtyard" | "porch" | "rooftop";
  camera: string;
  topicLine1: string;
  topicLine2: string;
  stamp: StampSpec | null;
  startSec: number;
  endSec: number;
  durationSec: number;
  startFrame: number;
  endFrame: number;
  speechDurSec: number;
  wordCount: number;
  tts: string;
}

export interface WordToken {
  text: string;
  raw: string;
  beatId: string;
  startMs: number;
  endMs: number;
  startFrame: number;
  endFrame: number;
}

export interface CaptionPage {
  beatId: string;
  text: string;
  startMs: number;
  endMs: number;
  startFrame: number;
  endFrame: number;
  words: WordToken[];
}

export const TIMELINE = rawTimeline as {
  title: string;
  voice: string;
  fps: number;
  durationSec: number;
  durationInFrames: number;
  totalWords: number;
  beats: BeatSpec[];
  words: WordToken[];
  pages: CaptionPage[];
};

export const FPS = TIMELINE.fps;
export const DURATION_IN_FRAMES = TIMELINE.durationInFrames;
export const WIDTH = 1080;
export const HEIGHT = 1920;

export function getBeatAtFrame(frame: number): { beat: BeatSpec; index: number; localFrame: number; progress: number } {
  const f = Math.max(0, Math.min(DURATION_IN_FRAMES - 1, frame));
  for (let i = 0; i < TIMELINE.beats.length; i++) {
    const b = TIMELINE.beats[i];
    if (f >= b.startFrame && f < b.endFrame) {
      const dur = Math.max(1, b.endFrame - b.startFrame);
      return { beat: b, index: i, localFrame: f - b.startFrame, progress: (f - b.startFrame) / dur };
    }
  }
  const last = TIMELINE.beats[TIMELINE.beats.length - 1];
  const dur = Math.max(1, last.endFrame - last.startFrame);
  return { beat: last, index: TIMELINE.beats.length - 1, localFrame: dur - 1, progress: 1 };
}

/** Deterministic speaking energy [0..1] at frame, derived strictly from words.json */
export function getSpeechActivity(frame: number): number {
  for (let i = 0; i < TIMELINE.words.length; i++) {
    const w = TIMELINE.words[i];
    if (frame >= w.startFrame && frame <= w.endFrame) {
      const span = Math.max(1, w.endFrame - w.startFrame);
      const t = (frame - w.startFrame) / span;
      return Math.sin(t * Math.PI) * 0.85 + 0.15;
    }
  }
  return 0;
}

/** 7-frame decaying flip-shake impact kick (borrowed from claude-animated-shorts KICKS) */
export function getStampKick(frame: number): { x: number; y: number; roll: number } {
  for (const b of TIMELINE.beats) {
    if (!b.stamp) continue;
    const dt = frame - b.stamp.triggerFrame;
    if (dt >= 0 && dt < 8) {
      const decay = Math.pow(1 - dt / 8, 1.7);
      const sign = dt % 2 === 0 ? 1 : -1;
      return {
        x: sign * 0.045 * decay,
        y: -Math.abs(decay) * 0.035 + sign * 0.015 * decay,
        roll: sign * 0.014 * decay,
      };
    }
  }
  return { x: 0, y: 0, roll: 0 };
}

/** Deterministic PRNG (Mulberry32) so scattered pebbles/details never jitter across frames */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
