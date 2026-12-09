import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const root = process.cwd();
const scriptPath = path.join(root, 'src/message-brokers-arena/script.json');
const outDir = path.join(root, 'out/message-brokers-frame-qa');
if (!fs.existsSync(scriptPath)) {
  console.error('Run this from the repository root; missing src/message-brokers-arena/script.json');
  process.exit(1);
}
const script = JSON.parse(fs.readFileSync(scriptPath, 'utf8'));
const fps = 60;
const samples = [];
let cursor = 0;
for (const beat of script.beats) {
  const duration = beat.cues.reduce((sum, cue) => sum + Number(cue[1] || 0), 0);
  const offsets = [Math.min(0.35, duration * 0.2), duration * 0.5, Math.max(0.05, duration - 0.3)];
  offsets.forEach((offset, i) => {
    samples.push({beat: beat.id, sample: i + 1, seconds: cursor + offset, frame: Math.round((cursor + offset) * fps)});
  });
  cursor += duration;
}
fs.mkdirSync(outDir, {recursive: true});
fs.writeFileSync(path.join(outDir, 'frame-manifest.json'), JSON.stringify({fps, totalSeconds: cursor, samples}, null, 2));

for (const item of samples) {
  const name = `${String(samples.indexOf(item) + 1).padStart(2, '0')}-${item.beat}-${item.sample}.png`;
  const output = path.join(outDir, name);
  console.log(`\n[frame QA] ${item.beat} · ${item.seconds.toFixed(2)}s · frame ${item.frame}`);
  const result = spawnSync('npx', [
    'remotion', 'still', 'src/index.ts', 'MessageBrokersArena', output,
    `--frame=${item.frame}`, '--scale=0.5', '--gl=angle', '--concurrency=1',
    '--browser-executable', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ], {stdio: 'inherit', cwd: root});
  if (result.status !== 0) {
    console.error(`Failed rendering ${item.beat} sample ${item.sample}.`);
    process.exit(result.status ?? 1);
  }
}

const contactSheet = path.join(outDir, 'contact-sheet.jpg');
const ffmpeg = spawnSync('ffmpeg', [
  '-y', '-framerate', '1', '-pattern_type', 'glob', '-i', path.join(outDir, '[0-9][0-9]-*.png'),
  '-vf', 'scale=270:480,tile=3x9:padding=12:margin=12:color=0x0c1220',
  '-frames:v', '1', contactSheet,
], {stdio: 'inherit', cwd: root});
if (ffmpeg.status !== 0) {
  console.warn('\nStills are ready, but ffmpeg could not assemble the contact sheet.');
  console.warn(`Review the PNGs in ${outDir}`);
} else {
  console.log(`\nContact sheet: ${contactSheet}`);
}
console.log(`\nRendered ${samples.length} representative frames. Inspect the contact sheet and individual frames before full render.`);
