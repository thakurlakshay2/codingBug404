# Message Brokers — Frame QA Gate

This is a required visual gate, not a claim that the frames have passed. Run it after the source is overlaid into the repository and dependencies are installed.

```bash
cd /path/to/codingBug404
node scripts/validate-message-brokers-frames.mjs
```

The script renders three frames per beat (entry, midpoint, exit) at 50% resolution and writes a contact sheet to `out/message-brokers-frame-qa/contact-sheet.jpg`.

## Inspect every frame against these checks

1. **3D read:** the hero has visible front, side and top planes; bevels catch light; metal/glass materials have highlights; the object casts or receives a readable contact shadow. If it reads as a flat icon, fail it.
2. **Safe zones:** no 3D geometry crosses into the topic strip/title band (top 0–350 px), subtitle band (1150–1460 px), or bottom interface-safe band (1460–1920 px).
3. **Text collision:** no object, packet trail, glow, or high-contrast detail competes with the scene title, description, or subtitle line.
4. **Composition:** the hero is the first thing the eye finds; secondary props are smaller and separated; no unintended tangencies or object intersections.
5. **Depth:** foreground, subject and background are visibly separated. Avoid a flat front-on lineup; retain an oblique camera angle and parallax where it helps.
6. **Narration sync:** the selected frame must show the object/state named by that beat. The entry frame should anticipate the spoken concept; midpoint should show the action; exit should show its result.
7. **Continuity:** packet origins and destinations make sense; packets do not teleport; a message is not duplicated unless the narration describes fan-out; completed objects dim rather than abruptly disappear.
8. **Contrast:** subtitle text remains readable over the darkest gradient; lane colours stay on architecture edges, not confused with semantic success/error states.
9. **Verdict scoreboard:** Kafka, Pulsar and SQS rows light in narration order; no row lights early; 3D miniatures remain behind the opaque card.
10. **Keeper frame:** decision card is readable at phone size and not obscured by the 3D scene.
11. **Ask frame:** vote chips are evenly spaced, visually distinct and inside the central safe area.

## Required fixes before full render

- Any text collision: reposition the camera or object, not the text.
- Any cropped hero: widen the camera or scale the object down; do not hide the crop with a gradient.
- Any flat-looking object: add real geometry depth, bevels, material response, and a lighting edge; do not solve it with more glow.
- Any frame that does not match the spoken line: retime the packet/object action to the cue.
- Any inconsistent look between entry/mid/exit: simplify the action and stage one clear event per beat.

## Honest status

A successful still-render command only proves that the frame rendered. Visual QA passes only after a human inspects the contact sheet and full-resolution key frames. The full video render and audio sync are separate gates.
