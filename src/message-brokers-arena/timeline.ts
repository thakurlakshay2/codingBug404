import script from './script.json';

export const FPS = 60;
export const PREVIEW_FPS = 30;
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
  ACCENT: '#38d6c6',
  KAFKA: '#5aa9ff',
  PULSAR: '#b49bff',
  SQS: '#ffc24a',
  DANGER: '#ff6b81',
};

const fullTopic = (script as {topic?: string}).topic ?? '';
// Keep the spoken/searchable title in script.json, but fit the persistent strip.
export const TOPIC = fullTopic.includes(':') ? fullTopic.slice(fullTopic.indexOf(':') + 1).trim() : fullTopic;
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
export type Cue = {beat: string; cueIndex: number; accent: string; start: number; end: number; designDuration: number; words: Word[]; plain: string};

function parseWords(text: string, start: number, dur: number): Word[] {
  let inHl = false;
  const parsed = text.split(/\s+/).filter(Boolean).map((rawWord) => {
    const stars = (rawWord.match(/\*/g) || []).length;
    const hl = inHl || rawWord.startsWith('*');
    if (stars % 2 === 1) inHl = !inHl;
    return {text: rawWord.replace(/\*/g, ''), hl};
  });
  const weights = parsed.map((word) => Math.max(2, word.text.length));
  const total = weights.reduce((sum, weight) => sum + weight, 0) || 1;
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
  return beat.cues.map(([text, dur, _voiceLine, designDuration], cueIndex) => {
    const cue = {beat: beat.id, cueIndex, accent: beat.accent, start: cursor, end: cursor + dur, designDuration: designDuration ?? dur, words: parseWords(text, cursor, dur), plain: text.replace(/\*/g, '')};
    cursor += dur;
    return cue;
  });
});

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

// Voice-sync-safe event anchor. Keep offsets inside the named narration cue.
export const at = (beatId: string, cueIndex: number, offsetSeconds = 0) => {
  const cue = cues.find((item) => item.beat === beatId && item.cueIndex === cueIndex);
  if (!cue) throw new Error(`Unknown cue ${beatId}[${cueIndex}]`);
  const ratio = Math.min(1, Math.max(0, offsetSeconds / Math.max(0.001, cue.designDuration)));
  return cue.start + ratio * (cue.end - cue.start);
};
