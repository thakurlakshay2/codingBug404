import fs from 'node:fs';
import assert from 'node:assert/strict';
const root=new URL('../data/',import.meta.url);
const s=JSON.parse(fs.readFileSync(new URL('script.json',root)));
const t=JSON.parse(fs.readFileSync(new URL('timeline.json',root)));
const b=JSON.parse(fs.readFileSync(new URL('storyboard.json',root)));
assert.equal(t.durationInFrames,t.durationSec*t.fps);
for(const x of s.beats){assert.ok(x.endSec>x.startSec);assert.ok(x.startSec>=0);assert.ok(x.sceneIds.length)}
for(const x of b.scenes){assert.ok(x.endSec>x.startSec);assert.ok(x.events.length)}
console.log('Data validation passed');
