// One timing model for the video (subtitles, packets, labels) and for the node scripts
// (retime, voice files, SFX file). Change timing here only, so they can never drift apart.
const SPOKEN_AS_WORD = new Set(['SYN', 'ACK', 'GET', 'RAM', 'POST', 'CRUD', 'REST', 'JSON']);

export function syllables(word) {
  const w = word.replace(/[^A-Za-z0-9-]/g, '');
  if (!w) return 0;
  return w.split('-').filter(Boolean).reduce((n, p) => {
    if (/^\d+$/.test(p)) return n + p.length * 2;
    if (/^[A-Z]{2,5}$/.test(p) && !SPOKEN_AS_WORD.has(p)) return n + p.length; // D N S, I P
    const lower = p.toLowerCase();
    let c = (lower.match(/[aeiouy]+/g) || []).length;
    if (c > 1 && /[^aeiouy]e$/.test(lower) && lower.length > 3 && !/(ke|ne|se|re|pe|le)$/.test(lower)) c -= 1;
    return n + Math.max(1, c);
  }, 0);
}

// Extra time (in syllable units) a voice spends after a word that ends a phrase.
const pauseAfter = (w) => (/(\.\.\.|[.?!])$/.test(w) ? 1.6 : /[,:;]$|^-$/.test(w) ? 0.8 : 0);

export function cueWords(text, start, dur, wt) {
  let inHl = false;
  const parsed = text.split(' ').filter(Boolean).map((tok) => {
    const stars = (tok.match(/\*/g) || []).length;
    const hl = inHl || tok.startsWith('*');
    if (stars % 2 === 1) inHl = !inHl;
    const t = tok.replace(/\*/g, '');
    return {text: t, hl, talk: Math.max(0.6, syllables(t)), rest: pauseAfter(t)};
  });
  // v7: measured word times from the voice take (seconds from the cue start), one [t0, t1] per displayed word
  if (wt && wt.length === parsed.length) return parsed.map((p, i) => ({text: p.text, hl: p.hl, t0: start + wt[i][0], t1: start + wt[i][1]}));
  if (parsed.length) parsed[parsed.length - 1].rest = 0;
  const total = parsed.reduce((s, p) => s + p.talk + p.rest, 0);
  const span = Math.max(0.5, dur - 0.25);
  let t = start;
  return parsed.map((p) => {
    const t0 = t;
    const t1 = t0 + (p.talk / total) * span;
    t = t1 + (p.rest / total) * span;
    return {text: p.text, hl: p.hl, t0, t1};
  });
}

const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');

// at: 1.5 (seconds from beat start) | "w:server" (when that subtitle word is spoken)
//     "w:server+0.4" | "c:2" (start of the beat's 2nd cue) | "c:2-0.2"
export function resolveAt(at, beat) {
  if (typeof at === 'number') return beat.start + at;
  const m = /^(w|c):(.+?)([+-]\d*\.?\d+)?$/.exec(at);
  if (!m) throw new Error(`Bad anchor "${at}" in beat ${beat.id}`);
  const off = m[3] ? Number(m[3]) : 0;
  if (m[1] === 'c') {
    const c = beat.timed[Number(m[2]) - 1];
    if (!c) throw new Error(`Beat ${beat.id} has no cue ${m[2]}`);
    return c.start + off;
  }
  const word = beat.timed.flatMap((c) => c.words).find((w) => norm(w.text) === norm(m[2]));
  if (!word) throw new Error(`Word "${m[2]}" is not spoken in beat ${beat.id}`);
  return word.t0 + off;
}

export const TAIL = 0.8;

export function buildTimeline(script) {
  let acc = 0;
  const events = [];
  const beats = script.beats.map((b, index) => {
    const start = acc;
    let t = start;
    const timed = b.cues.map(([text, dur, voice, wt]) => {
      const cue = {beat: b.id, accent: b.accent, start: t, end: t + dur, dur, text, voice,
        words: cueWords(text, t, dur, wt), plain: text.replace(/\*/g, '')};
      t += dur;
      return cue;
    });
    acc = t;
    const beat = {...b, index, start, end: t, dur: t - start, timed};
    for (const e of b.events || []) {
      if (events.some((x) => x.id === e.id)) throw new Error('Duplicate event id ' + e.id);
      const at = resolveAt(e.at, beat);
      events.push({...e, beat: b.id, t: at, end: at + (e.dur ?? 0.5)});
    }
    return beat;
  });
  events.sort((a, b) => a.t - b.t);
  return {beats, cues: beats.flatMap((b) => b.timed), events, total: acc + TAIL};
}

// Estimated speaking time of one voice line (ElevenLabs text with [tags]), in seconds.
const TAG_SECONDS = {'short pause': 0.3, pause: 0.5, 'long pause': 0.8, sighs: 0.6, exhales: 0.6, gulps: 0.5, laughs: 0.8,
  'bell ringing': 0.8, heartbeat: 0.8, 'engine starting': 0.8, 'keyboard typing': 0.8, 'drum roll': 1.0};
export function measureVoice(line, sylPerSec) {
  let pause = 0;
  for (const [, tag] of line.matchAll(/\[([^\]]+)\]/g)) pause += TAG_SECONDS[tag.toLowerCase()] ?? 0;
  const text = line.replace(/\[[^\]]*\]/g, ' ');
  pause += (text.match(/\.\.\./g) || []).length * 0.35 + (text.match(/ - /g) || []).length * 0.25;
  const syl = text.split(/\s+/).reduce((n, w) => n + syllables(w), 0);
  return {syl, pause, seconds: syl / sylPerSec + pause};
}
