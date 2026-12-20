// One list of sound rows, built once from script.json + sfxlib.json, used by make-subtitles.mjs (the master file)
// and sfx-render.mjs (the audio) and direct-check.mjs (the checks). Nothing here is timed by hand.
export function buildRows(script, lib, tl) {
  const sounds = lib.sounds;
  const rows = [];
  const add = (r) => rows.push(r);
  const mk = (id, start, len, key, what, beat, over = {}) => {
    const s = sounds[key];
    if (!s) throw new Error(`Event ${id} uses unknown sound "${key}". Add it to src/sfxlib.json`);
    return {id, start, len, layer: s.layer, key, what, level: over.level ?? s.level, pan: over.pan ?? 0, fade: s.fade,
      beat, prompt: s.prompt, at: s.at ?? 0, hush: !!over.hush};
  };
  for (const e of tl.events) add(mk(e.id, e.t, e.dur ?? 0.5, e.sound, e.what, e.beat, e));
  for (const b of tl.beats) if (b.title) add(mk('chip.' + b.id, b.start + 0.05, 0.3, 'ui.chip', `step label "${b.title}" slides in at the top`, b.id));
  add(mk('topic', 0.1, 0.3, 'ui.chip', `topic strip "${script.topic}" drops in`, tl.beats[0].id));
  rows.sort((a, b) => a.start - b.start || a.id.localeCompare(b.id));
  return rows;
}
// the moment the sound's "hit" must land on the screen
export const hitTime = (r) => r.start + r.len * r.at;
