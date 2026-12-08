import fs from 'node:fs';
const s=JSON.parse(fs.readFileSync(new URL('../data/script.json',import.meta.url)));
const ts=x=>{let n=Math.round(x*1000),h=Math.floor(n/3600000);n%=3600000;let m=Math.floor(n/60000);n%=60000;let z=Math.floor(n/1000);n%=1000;return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(z).padStart(2,'0')},${String(n).padStart(3,'0')}`};
fs.writeFileSync(new URL('../out/voiceover.srt',import.meta.url),s.beats.map((b,i)=>`${i+1}\n${ts(b.startSec)} --> ${ts(b.endSec)}\n${b.text}`).join('\n\n')+'\n');
fs.writeFileSync(new URL('../out/voiceover-script.txt',import.meta.url),s.beats.map(b=>b.text).join('\n\n')+'\n');
