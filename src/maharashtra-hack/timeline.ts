import script from './script.json';
import {TAIL, buildTimeline, type Word as TimedWord} from './timing.js';

export const FPS = 60; // master frame rate
export const PREVIEW_FPS = 30; // quick preview composition
export const W = 1080;
export const H = 1920;

export const C = {
  BG: '#0c1220',
  BG2: '#070b18',
  PANEL: '#141c30',
  LINE: '#273251',
  INK: '#eef2fb',
  MUTED: '#93a0bd',
  LOW: '#5aa9ff',
  MID: '#ffc24a',
  HIGH: '#ff6b81',
  OK: '#3ddc97',
  VIOLET: '#b49bff',
};

// cue = [subtitle text, seconds, optional ElevenLabs voice line]; sfx = [offset s from beat start, prompt, length s, volume dB]
// Short topic name (about 28 characters at most), shown at the top for the whole video
export const TOPIC: string = (script as {topic?: string}).topic ?? '';

// v6: optional lens (vignette and grain strength, 0 to 1) set per reel in script.json
export const LENS: {vignette: number; grain: number} = {vignette: 0.42, grain: 0.05, ...((script as {lens?: object}).lens ?? {})};

const tl = buildTimeline(script);
export type Word = TimedWord;
export type Cue = {beat: string; accent: string; start: number; end: number; words: Word[]; plain: string};
export type Ev = {id: string; beat: string; t: number; end: number; dur?: number; sound: string; what: string; pan?: number};
export const beats = tl.beats as {id: string; index: number; title: string; accent: string; start: number; dur: number; end: number}[];
export const cues = tl.cues as Cue[];
export const events = tl.events as Ev[];
export const TOTAL_SEC = tl.total;
export const framesFor = (fps: number) => Math.ceil(TOTAL_SEC * fps);
export const TOTAL_FRAMES = framesFor(FPS);
export {TAIL};

export const bs = (id: string): number => {
  const b = beats.find((x) => x.id === id);
  if (!b) throw new Error('Unknown beat ' + id);
  return b.start;
};
// A named moment from script.json. Code and the SFX file read the same number.
export const ev = (id: string): Ev => {
  const e = events.find((x) => x.id === id);
  if (!e) throw new Error('Unknown event ' + id);
  return e;
};

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
