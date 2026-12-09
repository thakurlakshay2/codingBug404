# Director's Cut v3 — material, staging and camera redesign

## The correction

v2 added movement but still used too many simple box primitives, a full-frame 3D composition, and a fixed screen-space title/subtitle system that could visually compete with the objects. v3 changes the visual grammar and the frame architecture instead of adding more movement.

## Frame architecture

The 1080 × 1920 frame is divided into fixed, non-overlapping bands:

| Band | Pixel range | Purpose |
|---|---:|---|
| Topic strip | 90–150 | Persistent searchable topic |
| Chapter/title | 218–300 | One title and one short explanation |
| 3D stage | 360–1120 | All 3D objects, packet paths and camera motion; clipped to this viewport |
| Kinetic captions | 1160–1460 | One narration cue, with the whole line visible |
| Interface-safe footer | 1460–1920 | Kept visually quiet |

The 3D stage is its own 1080 × 760 canvas. This is the primary collision fix: objects cannot render over the title, subtitle or bottom UI bands. The verdict scoreboard, keeper and ask cards intentionally occupy the stage only after the 3D world has simplified to a dim background.

## Material / modelling language

- Anodised dark-metal bodies with visible side and top planes.
- Rounded, bevelled geometry instead of unmodified flat boxes.
- Inset glass/display panels, machined trim, rails, vents, status lamps and layered bases.
- Physical materials with metalness, roughness and clearcoat variation; directional and coloured rim lighting reveal curvature.
- Soft contact-shadow ellipses under hero plinths. Glow is a supporting accent, not a substitute for geometry.
- No real logos, wordmarks or mascots.

## Shot sequence

| Beat | Shot / staging | Orchestrated action | Camera / focus |
|---|---|---|---|
| Hook | Oblique macro on a four-bay server rack; small crowd of customers recedes behind it | Order packets converge on the rack; load gauge rises; rack shudders only at peak | Start close, ease back just enough to reveal the overload |
| Why | Producer terminal left, broker chassis centre, three consumer workstations right | One event enters the broker, fills visible buffer slots, then fans out to consumers at different rates | Stable oblique wide; camera settles while the decoupling idea lands |
| Arena | Three separated raised lanes with independent edge tints | One event branches into three distinct system paths | Elevated three-quarter view; no lane overlaps another |
| Kafka | Three append-only log rails, each made of separate retained record blocks | Records append; offset marker travels; replay packet moves back across retained records | Lateral close-up with a restrained tracking move |
| Pulsar | Three broker nodes on an upper tier, three BookKeeper storage drums below | Packets descend from broker tier to storage tier | Front three-quarter view; vertical separation is the message |
| SQS | Queue chamber and conveyor with a worker terminal | Standard gets a ghost duplicate; FIFO separates two message groups; one received message becomes temporarily translucent/invisible, then acknowledgement completes it | Side angle that keeps queue and worker in one readable frame |
| Verdict | Three compact system miniatures behind an opaque, phone-readable scoreboard | Kafka, Pulsar and SQS fit rows light in narration order; no winner crown | Wide, calm comparison frame; overlay owns the reading area |
| Keeper | No active 3D object behind the card | Decision card holds still for a screenshot | Locked camera |
| Ask | Minimal stage and three vote chips | Vote chips resolve; next-topic tag appears | Locked camera, warm release |

## Motion discipline

- Every event is anchored to a named narration cue with `at(beatId, cueIndex, offsetSeconds)`.
- Packet paths have an origin, destination, arc and short trail. No packet teleportation.
- One dominant action per beat. Secondary LEDs and ambient movement remain restrained.
- Camera transitions are eased and settle before technical details need to be read.
- The scene is composed for the 3D stage's aspect ratio, not designed as a wide scene and then squeezed into a portrait frame.

## Truth / metaphor notes

- Customer silhouettes and order packets are illustrative, not measured traffic data.
- The broker buffer is a teaching metaphor for decoupling; actual broker persistence, acknowledgement and delivery semantics differ by system.
- Kafka ordering is per partition; replay is limited by retention.
- Pulsar's broker and BookKeeper storage are shown as separate layers; deployment details vary.
- SQS visibility timeout temporarily hides a received message; it does not delete it. Standard may duplicate/reorder; FIFO ordering is within a message group.
- The lane colours identify the three products for the viewer only. They are not official logos or claims about product status.

## Frame QA gate

Run `node scripts/validate-message-brokers-frames.mjs` from the repository root. It renders entry, midpoint and exit stills for every beat, then attempts to build a portrait contact sheet. Inspect every still against `FRAME-QA-CHECKLIST.md` before a full render. The script's successful exit is a render check, not a visual pass.
