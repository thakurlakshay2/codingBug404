# Add “Message Brokers: Kafka vs Pulsar vs Amazon SQS” to the repository
Slug: `message-brokers-arena`   Composition id: `MessageBrokersArena`   Target length: ~67 s (voice-dependent)   Form: `arena`   Accent: `#38D6C6` (mood choice)

Written against repo commit `d9ebffba2d58b9684f69dc073dd888ee24bcb1ae` (current main checked 9 Dec 2026), spec v4. The commit matches the v4 baseline. The current repo's `src/Root.tsx` still registers the controller reel using `framesFor(PREVIEW_FPS)` at 60fps, as warned in the spec.

## 1. What this package contains
This is a **pre-production content package**, not a compiled Remotion reel:
- `docs/facts.md`: sourced research and simplifications
- `docs/DIRECTION.md`: creative direction and value proposition
- `docs/storyboard.md`: beat-by-beat shot plan
- `docs/brand-colors.md`: no official hex values confirmed; mood tints only
- `docs/keeper-frame.md`: save-worthy decision card
- `audio/elevenlabs-script.txt`: voice script
- `audio/sfx-plan.md`: SFX prompts and beat-relative offsets
- `src/message-brokers-arena/script.json`: script data draft

## 2. Repository inspection
Checked `src/Root.tsx`, `src/reel-controller-service-repo/{Journey.tsx,Root.tsx}`, `package.json`, and current main commit. Current main is `d9ebffba2d58b9684f69dc073dd888ee24bcb1ae`. Donor candidate: `src/reel-controller-service-repo/` (tower donor is closest in code chrome, but the arena lanes are a new layout).

## 3. Next implementation steps
1. Copy the controller reel folder to `src/message-brokers-arena/`.
2. Replace its scene with a three-lane arena; keep the generic FontGate, camera, captions and topic strip where possible.
3. Add `MessageBrokersArena` to `src/Root.tsx` using `FPS` and `framesFor(FPS)`, not `PREVIEW_FPS`.
4. Build and review the 8–12 still contact sheet. The lane layout, scoreboard and three-way packet routing are untested.
5. Run `npx tsc --noEmit`, `npm run reel:subtitles`, `npm run sfx:plan`, and `npm run reel:test`. Do not call the reel verified until those checks pass.

## 4. Voice / sync / render
At repo root, put `ELEVENLABS_API_KEY` and `ELEVENLABS_VOICE_ID` in `.env.local` (never commit it). After implementing the reel folder:
```bash
cd ~/path/to/codingBug404 && ls .env.local package.json
export REEL=message-brokers-arena
npm run reel:subtitles
npm run voice:tts
npm run voice:sync
npm run sfx
npm run reel:render
npm run mux
```
Generate and listen to the first three cues before generating the rest; Roman-script Hinglish pronunciation and tags on the cloned voice remain untested.

## 5. Known limits
- No Remotion scene code was written or compiled in this package.
- No stills, contact sheet, 4K test render, voice clips or SFX audio were generated.
- Arena lanes and scoreboard are untested layout levers; use a 2D scoreboard overlay as fallback.
- No official brand hex values were confirmed for Kafka, Pulsar or SQS; lane tints are mood choices only.
- “Save” and “follow” effects are hypotheses; measure saves per reach, sends per reach and follows after 24–48 hours.

## 6. Undo
No repository files were changed by this package. No branch or commit was created.
