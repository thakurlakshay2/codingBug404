// Builds the message-broker audio scripts and subtitle files from its script.json.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';

const script = JSON.parse(readFileSync(new URL('../../src/message-broker/script.json', import.meta.url), 'utf8'));
const TAIL = 0.8;

const ts = (s) => {
  const ms = Math.round(s * 1000);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const sec = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  const p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(h)}:${p(m)}:${p(sec)},${p(r, 3)}`;
};

// Rough spoken-syllable count: vowel groups per word, tags removed, minus the silent final "e" of common
// English words. Checked by hand against 21 cues (within about one syllable per line). A guess, not a measurement.
const SILENT_E = new Set(['one', 'site', 'base', 'database', 'save', 'update', 'delete', 'expire', 'stampede', 'nine', 'rule', 'name', 'time', 'same', 'make', 'take', 'like', 'file', 'type', 'code']);
const syllables = (voice) =>
  voice
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(/[^A-Za-z\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
    .reduce((n, w) => {
      const lw = w.toLowerCase();
      let c = (lw.match(/[aeiou]+/g) || []).length;
      if (SILENT_E.has(lw) && c > 1) c -= 1;
      return n + Math.max(1, c);
    }, 0);

let t = 0;
let n = 1;
const srt = [];
const dub = [];
const eleven = [];
const sfxList = [];
const warnings = [];

for (const beat of script.beats) {
  dub.push(`[${beat.id.toUpperCase()}  starts at ${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}]`);
  const lines = [];
  for (const [text, dur, voice] of beat.cues) {
    const plain = text.replaceAll('*', '');
    srt.push(`${n}\n${ts(t)} --> ${ts(t + dur)}\n${plain}\n`);
    let pace = '';
    if (voice) {
      const sy = syllables(voice);
      const rate = sy / Math.max(0.5, dur - 0.25);
      const status = rate > 5.0 ? 'LONG' : rate > 4.4 ? 'TIGHT' : 'fits';
      pace = `  [${sy} syll, ${rate.toFixed(1)}/s ${status}]`;
      if (status !== 'fits') warnings.push(`cue ${n} (${beat.id}, ${t.toFixed(1)} s): ${status}, ${rate.toFixed(1)} syllables/s`);
      lines.push(voice);
    } else {
      warnings.push(`cue ${n} (${beat.id}): no voice line, using subtitle text`);
      lines.push(plain);
    }
    dub.push(`  (${dur.toFixed(1)}s)  ${plain}${pace}`);
    t += dur;
    n++;
  }
  eleven.push(lines.join('\n'));
  dub.push('');
  const beatStart = t - beat.cues.reduce((s, c) => s + c[1], 0);
  for (const [at, prompt, len, vol] of beat.sfx || []) sfxList.push({start: beatStart + at, len, vol, prompt, beat: beat.id});
}

sfxList.sort((a, b) => a.start - b.start);
const sfxSrt = sfxList.map(
  (e, i) => `${i + 1}\n${ts(e.start)} --> ${ts(e.start + e.len)}\nSFX (${e.len.toFixed(1)} s, ${e.vol} dB vs voice): ${e.prompt}\n`,
);

mkdirSync(new URL('../../src/message-broker/audio/', import.meta.url), {recursive: true});
const w = (name, body) => writeFileSync(new URL('../../src/message-broker/audio/' + name, import.meta.url), body);
w('subtitles.srt', srt.join('\n'));
w(
  'dubbing-script.txt',
  `REEL: dubbing script (about ${(t + TAIL).toFixed(1)} seconds)\n` +
    'Each line shows how long its subtitle stays on screen and a rough pace check (syllables per second; fits <= 4.4, TIGHT <= 5.0, LONG above).\n\n' +
    dub.join('\n'),
);
w('elevenlabs-script.txt', eleven.join('\n\n') + '\n');
w('sfx.srt', sfxSrt.join('\n'));

console.log(`Wrote subtitles.srt (${n - 1} cues), dubbing-script.txt, elevenlabs-script.txt, sfx.srt (${sfxList.length} effects). Total ${(t + TAIL).toFixed(1)} s`);
if (warnings.length) console.log('Pace and voice warnings:\n  ' + warnings.join('\n  '));
