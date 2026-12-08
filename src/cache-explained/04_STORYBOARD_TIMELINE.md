# Storyboard and timeline

Total: 74s / 2220 frames @ 30fps. All times estimated. See `data/storyboard.json` for machine-readable shot details.

## s01 — The repeat order (00–07s)
**Learning purpose:** Hook: familiar app interaction.

**Visual:** POV smartphone floats above a dark delivery-map world; restaurant tile pops in twice.

**Comprehension guardrail:** A familiar repeat action can be quick without asserting Swiggy’s internal implementation.

**Camera:** portrait medium framing; purposeful push/orbit; easing easeInOut. **Overlay:** one short focal label; subtitles in lower safe zone. **Transition:** motion-led cut. **SFX:** s01-fx1.

## s02 — The slow repeated trip (07–16s)
**Learning purpose:** Show repeated origin-database round trips.

**Visual:** Three glowing request packets travel from phone to a distant database cylinder; queue builds.

**Comprehension guardrail:** Every uncached request follows the slower source path in this simplified example.

**Camera:** portrait medium framing; purposeful push/orbit; easing easeInOut. **Overlay:** one short focal label; subtitles in lower safe zone. **Transition:** motion-led cut. **SFX:** s02-fx1.

## s03 — Remember the answer (16–27s)
**Learning purpose:** Introduce cache as nearby fast shelf.

**Visual:** A luminous compact cache vault appears between app and database; first data capsule is copied into it.

**Comprehension guardrail:** Friend-memory analogy is only an intuition; cache is software-managed storage.

**Camera:** portrait medium framing; purposeful push/orbit; easing easeInOut. **Overlay:** one short focal label; subtitles in lower safe zone. **Transition:** motion-led cut. **SFX:** s03-fx1.

## s04 — Hit vs miss (27–39s)
**Learning purpose:** Contrast two paths.

**Visual:** Split-screen: green short path to cache hit; amber long path to database on miss.

**Comprehension guardrail:** A hit avoids the origin lookup for that request; miss needs fallback.

**Camera:** portrait medium framing; purposeful push/orbit; easing easeInOut. **Overlay:** one short focal label; subtitles in lower safe zone. **Transition:** motion-led cut. **SFX:** s04-fx1.

## s05 — Fill the cache (39–53s)
**Learning purpose:** Show miss population.

**Visual:** Amber capsule travels database→app, duplicates into cache; next request takes green shortcut.

**Comprehension guardrail:** Cache-aside sequence: check, fetch on miss, populate, return.

**Camera:** portrait medium framing; purposeful push/orbit; easing easeInOut. **Overlay:** one short focal label; subtitles in lower safe zone. **Transition:** motion-led cut. **SFX:** s05-fx1.

## s06 — Freshness problem (53–65s)
**Learning purpose:** Show stale data and expiry.

**Visual:** Menu price tag changes at database; cache still shows old price; TTL ring expires and stale capsule dissolves.

**Comprehension guardrail:** TTL bounds lifetime but does not guarantee instant freshness; invalidation may be needed.

**Camera:** portrait medium framing; purposeful push/orbit; easing easeInOut. **Overlay:** one short focal label; subtitles in lower safe zone. **Transition:** motion-led cut. **SFX:** s06-fx1.

## s07 — Payoff and CTA (65–74s)
**Learning purpose:** Recap speed vs freshness.

**Visual:** Camera pulls back to reveal app→cache→database layered architecture; two concise labels.

**Comprehension guardrail:** Balanced trade-off; cache is not the source of truth in this example.

**Camera:** portrait medium framing; purposeful push/orbit; easing easeInOut. **Overlay:** one short focal label; subtitles in lower safe zone. **Transition:** motion-led cut. **SFX:** s07-fx1.

