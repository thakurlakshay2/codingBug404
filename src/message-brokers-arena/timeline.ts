import script from './script.json';

export const FPS = 60;
export const PREVIEW_FPS = 30;
export const W = 1080;
export const H = 1920;

export const C = {
  BG: '#080f1d',
  BG2: '#050814',
  PANEL: '#10192b',
  LINE: '#28354e',
  INK: '#f3f7ff',
  MUTED: '#96a4c1',
  ACCENT: '#38D6C6',
  KAFKA: '#5AA9FF',
  PULSAR: '#B49BFF',
  SQS: '#FFC24A',
  DANGER: '#FF718D',
  OK: '#52D9A3',
};

export const TOPIC = (script as {topic?: string}).topic ?? '';

type RawBeat = {id: string; title: string; accent: string; cues: [string, number, string?, number?][]};
const raw = (script as unknown as {beats: RawBeat[]}).beats;
let acc = 0;
export const beats = raw.map((b, index) => {
  const start = acc;
  const dur = b.cues.reduce((sum, cue) => sum + cue[1], 0);
  acc += dur;
  return {...b, index, start, dur, end: acc};
});

export const TAIL = 0.8;
export const TOTAL_SEC = acc + TAIL;
export const TOTAL_FRAMES = Math.ceil(TOTAL_SEC * FPS);
export const framesFor = (fps: number) => Math.ceil(TOTAL_SEC * fps);

export const bs = (id: string) => {
  const beat = beats.find((item) => item.id === id);
  if (!beat) throw new Error(`Unknown beat ${id}`);
  return beat.start;
};

export type Word = {text: string; hl: boolean; t0: number; t1: number};
export type Cue = {beat: string; accent: string; start: number; end: number; words: Word[]; plain: string};

function parseWords(text: string, start: number, dur: number): Word[] {
  let inHl = false;
  const parsed = text.split(' ').map((rawWord) => {
    const stars = (rawWord.match(/\*/g) || []).length;
    const hl = inHl || rawWord.startsWith('*');
    if (stars % 2 === 1) inHl = !inHl;
    return {text: rawWord.replace(/\*/g, ''), hl};
  });
  const weights = parsed.map((word) => Math.max(2, word.text.length));
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  const span = Math.max(0.5, dur - 0.25);
  let cursor = start;
  return parsed.map((word, i) => {
    const wordDur = (weights[i] / total) * span;
    const result = {...word, t0: cursor, t1: cursor + wordDur};
    cursor += wordDur;
    return result;
  });
}

export const cues: Cue[] = beats.flatMap((beat) => {
  let cursor = beat.start;
  return beat.cues.map(([text, dur]) => {
    const cue = {
      beat: beat.id,
      accent: beat.accent,
      start: cursor,
      end: cursor + dur,
      words: parseWords(text, cursor, dur),
      plain: text.replace(/\*/g, ''),
    };
    cursor += dur;
    return cue;
  });
});

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
