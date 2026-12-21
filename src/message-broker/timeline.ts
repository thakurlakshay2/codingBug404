import script from './script.json';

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

type RawBeat = {id: string; title: string; accent: string; cues: [string, number, string?][]; sfx?: [number, string, number, number][]};
const raw = script.beats as RawBeat[];

let acc = 0;
export const beats = raw.map((b, index) => {
  const start = acc;
  const dur = b.cues.reduce((s, c) => s + c[1], 0);
  acc += dur;
  return {...b, index, start, dur, end: acc};
});

export const TAIL = 0.8;
export const TOTAL_SEC = acc + TAIL;
export const framesFor = (fps: number) => Math.ceil(TOTAL_SEC * fps);
export const TOTAL_FRAMES = framesFor(FPS);

export const bs = (id: string): number => {
  const b = beats.find((x) => x.id === id);
  if (!b) throw new Error('Unknown beat ' + id);
  return b.start;
};

export type Word = {text: string; hl: boolean; t0: number; t1: number};
export type Cue = {beat: string; accent: string; start: number; end: number; words: Word[]; plain: string};

// "*" toggles keyword highlighting, so "*GET /*" highlights both words.
function parseWords(text: string, start: number, dur: number): Word[] {
  const tokens = text.split(' ');
  let inHl = false;
  const parsed = tokens.map((tok) => {
    const stars = (tok.match(/\*/g) || []).length;
    const hl = inHl || tok.startsWith('*');
    if (stars % 2 === 1) inHl = !inHl;
    return {text: tok.replace(/\*/g, ''), hl};
  });
  const weights = parsed.map((p) => Math.max(2, p.text.length));
  const total = weights.reduce((a, b) => a + b, 0);
  const span = Math.max(0.5, dur - 0.25);
  let t = start;
  return parsed.map((p, i) => {
    const d = (weights[i] / total) * span;
    const w = {text: p.text, hl: p.hl, t0: t, t1: t + d};
    t += d;
    return w;
  });
}

export const cues: Cue[] = beats.flatMap((b) => {
  let t = b.start;
  return b.cues.map(([text, dur]) => {
    const cue: Cue = {
      beat: b.id,
      accent: b.accent,
      start: t,
      end: t + dur,
      words: parseWords(text, t, dur),
      plain: text.replace(/\*/g, ''),
    };
    t += dur;
    return cue;
  });
});

export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
