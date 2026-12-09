# DIRECTION: Kafka vs Pulsar vs SQS — Visual Redesign v3
**Date:** 9 Dec 2026  
**Series:** Backend Systems, Part 01

**Value:** Keep: a decision card mapping Kafka / Pulsar / SQS to their strongest fit. Send: to a teammate who says “Kafka for everything”. Follow: Part 02, RabbitMQ vs Kafka; then delivery semantics and DLQs.

**Form:** `arena`. One order event is staged across three architecture lanes. Progress: `scoreboard`; the verdict beat fills three workload-fit rows in narration order. The actual system explanations are then shown in dedicated close-ups. `decision` was rejected because a scoreboard alone would flatten the architecture; `journey` was rejected because the reel is a workload comparison, not one request path.

**Feeling:** overload anxiety → relief through decoupling → curiosity about the three designs → clarity on the trade-offs.

**Signature moment:** the same order packet branches into three visually different physical systems: a retained Kafka log, Pulsar brokers above separate BookKeeper storage, and an SQS message temporarily hidden during visibility timeout.

**Accent:** `#38d6c6` (mood/signature choice, not a claimed product brand colour). Kafka blue `#5aa9ff`, Pulsar violet `#b49bff`, and SQS amber `#ffc24a` are editorial lane identifiers only. Amber is restricted to SQS edges and packets so it does not redefine the semantic caution token.

## Keep / Send / Follow
- **Keep:** Screenshot the decision card.
- **Send:** Send to a teammate selecting a broker without comparing workload and operational requirements.
- **Follow:** Backend Systems series; next episode RabbitMQ vs Kafka.

## Emotion map
| Beat | Feeling | Intensity | Turn |
|---|---|---:|---|
| Hook | urgency | 5 | database visibly saturates |
| Why | relief | 2 | broker absorbs the burst |
| Arena | curiosity | 3 | one event branches into three lanes |
| Kafka | confidence | 4 | offset replay becomes tangible |
| Pulsar | curiosity / awe | 4 | broker and storage are visibly separate |
| SQS | relief | 3 | visibility timeout is shown as temporary |
| Verdict | aha | 5 | workload determines the fit |
| Keeper | clarity | 2 | card holds for screenshot |
| Ask | warmth | 2 | vote and next topic |

## Candidate directions (scores 1–5)
| Candidate | Emotional fit | Distinct | Buildable | Legible muted | Total |
|---|---:|---:|---:|---:|---:|
| **Selected: industrial product-film arena** — machined systems on raised platforms, physical message packets, close-up architecture reveals | 5 | 5 | 4 | 5 | **19** |
| Futuristic hologram comparison — floating glass panels and UI overlays | 3 | 3 | 5 | 3 | 14 |
| Abstract network constellation — dots, lines and data streams | 3 | 4 | 4 | 2 | 13 |

The selected direction is more tactile and more legible than the hologram/network options. It uses existing Drei `RoundedBox` and Three.js primitives, with no new assets or dependencies.

## Direction cards
| Beat | Shot / staging | Light / grade | Motion / object behaviour |
|---|---|---|---|
| Hook | Oblique macro on a detailed four-bay server rack; customer silhouettes recede behind it | cool navy metal; HIGH warning edge only at overload | packets converge; load gauge rises; one restrained rack shudder at peak |
| Why | Producer terminal left, broker chassis centre, three consumer workstations right | teal rim as relief; neutral metal bodies | producer sends; broker buffer fills; consumers drain at independent rates |
| Arena | Three separated raised lanes | blue / violet / amber edge identifiers | same packet branches into three distinct system paths |
| Kafka | Three append-only rails made from individual retained records | cool blue | records append; offset marker moves; replay packet travels back across retained records |
| Pulsar | Broker nodes on upper tier; BookKeeper storage drums on lower tier | violet rim and storage glints | packets descend from broker layer to persistent storage layer |
| SQS | Queue chamber, message packets and worker terminal | dark neutral body; amber rim | Standard may duplicate; FIFO shows separate message-group lanes; a received message becomes translucent during visibility timeout; acknowledgement completes it |
| Verdict | Three compact miniatures on separate plinths | teal signature accent | no podium or universal winner; camera settles |
| Keeper | Screenshot-readable decision card in isolated stage band | high-contrast dark panel | no competing movement; hold for reading |
| Ask | Three vote chips and next-topic tag | warm neutral release | chips enter once, then hold |

## Layout and collision contract
- Topic strip: y=90–150.
- Chapter title/description: y=218–300.
- 3D stage: y=360–1120, clipped to its own 1080×760 canvas.
- Captions: y=1160–1460.
- Bottom UI-safe area: y=1460–1920.
- No 3D geometry, packet trail or glow may cross the stage boundary. The verdict scoreboard fills as Kafka, Pulsar and SQS are named. If the hero is cropped, change camera distance or object scale; do not move the caption band.

## Truth check / simplifications
- Customer silhouettes and order packets are illustrative, not measured traffic data.
- Kafka ordering is per partition; replay is possible only while records remain retained.
- Pulsar's brokers and BookKeeper storage are separate architectural layers; the visual is simplified.
- SQS Standard can duplicate/reorder; FIFO preserves order within a message group.
- Visibility timeout temporarily hides a received message; it does not delete it.
- No throughput, latency or cost ranking is claimed.

## Buildability and validation
- **Verified in branch:** Remotion 4, ThreeCanvas, React Three Fiber, Drei, fonts, and MessageBrokersArena registration.
- **Implemented but untested in this environment:** bevelled 3D props, physical material pass, new camera staging, separate stage viewport, cue-anchored packet paths.
- **Fallback:** reduce simultaneous geometry and keep one hero object per beat; do not revert to flat CSS cards as the primary scene.
- Run `node scripts/validate-message-brokers-frames.mjs`, inspect every still against `FRAME-QA-CHECKLIST.md`, fix collisions/crops/flat forms, then run typecheck and full render.

## Direction ledger row
| Reel | Layout | Opening | Camera | Grade | Signature | Packets | Transition | Form | Progress |
|---|---|---|---|---|---|---|---|---|---|
| Message Brokers v3 | isolated 3D stage + three architecture lanes | oblique server-rack macro | macro pullback, lateral log track, vertical broker/storage reveal | navy metal, teal signature, semantic lane identifiers | one order event branches into three physical architectures | cue-anchored beveled packet cubes with trails | match cut from overload to buffer, then lane split | arena | scoreboard |

**Differences vs the last ledgered controller/service/repository reel:** layout, opening, camera language, grade, signature moment, packet behaviour, transition, form and progress. 9/10 dimensions change; brand core and typography remain stable.
