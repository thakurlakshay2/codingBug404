// Builds subtitles.srt and dubbing-script.txt from src/script.json.
// The video reads the very same file, so the SRT always matches the animation.
import {readFileSync, writeFileSync, mkdirSync} from 'node:fs';

const script = JSON.parse(readFileSync(new URL('../src/script.json', import.meta.url), 'utf8'));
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

let t = 0;
let n = 1;
const srt = [];
const dub = [];
for (const beat of script.beats) {
  dub.push(`[${beat.id.toUpperCase()}  starts at ${Math.floor(t / 60)}:${(t % 60).toFixed(1).padStart(4, '0')}]`);
  for (const [text, dur] of beat.cues) {
    const plain = text.replaceAll('*', '');
    srt.push(`${n}\n${ts(t)} --> ${ts(t + dur)}\n${plain}\n`);
    dub.push(`  (${dur.toFixed(1)}s)  ${plain}`);
    t += dur;
    n++;
  }
  dub.push('');
}

mkdirSync(new URL('../out/', import.meta.url), {recursive: true});
writeFileSync(new URL('../out/subtitles.srt', import.meta.url), srt.join('\n'));
writeFileSync(
  new URL('../out/dubbing-script.txt', import.meta.url),
  `INTERNET JOURNEY REEL: dubbing script (about ${(t + TAIL).toFixed(1)} seconds)\n` +
    'Each line shows how long its subtitle stays on screen.\n\n' +
    dub.join('\n'),
);
console.log(`Wrote out/subtitles.srt (${n - 1} cues) and out/dubbing-script.txt, total ${(t + TAIL).toFixed(1)} s`);
