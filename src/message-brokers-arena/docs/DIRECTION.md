# DIRECTION: Message Brokers — Kafka vs Pulsar vs Amazon SQS
**Date:** 9 Dec 2026  
**Series:** Backend Systems, Part 01

**Value:** Keep: a decision card mapping Kafka / Pulsar / SQS to their strongest fit. | Send: to the teammate who says “Kafka for everything”. | Follow: Part 02, RabbitMQ vs Kafka; then delivery semantics and DLQs.

**Form:** `arena`. Three lanes receive the same order event; a scoreboard fills as each system is tested. `decision` lost because the visual contest makes the differences easier to compare. `journey` lost because this is not one request path; it is a choice among three systems.

**Feeling:** the viewer moves from “I need a broker” anxiety to “I can choose based on workload” clarity.

**Signature moment:** one glowing order packet splits into three lanes; Kafka stores it as an offset-addressable log, Pulsar routes it through a broker over separate BookKeeper storage, and SQS hides it from other workers during visibility timeout.

**Accent:** `#38D6C6` (mood accent, not a claimed brand colour). Three lane tints are visual identifiers only, not official brand colours: Kafka blue `#5AA9FF`, Pulsar violet `#B49BFF`, SQS amber `#FFC24A`. Keep amber on a rim/chip because it approaches the semantic caution colour.

## Keep / Send / Follow
- **Keep:** Screenshot the final decision card.
- **Send:** Send to a teammate choosing a broker without understanding the workload.
- **Follow:** “Backend Systems” series; next episode RabbitMQ vs Kafka.

## Emotion map
| Beat | Feeling | Intensity | Turn |
|---|---|---:|---|
| Hook | urgency | 5 | overloaded database |
| Why | relief / understanding | 2 | decoupling shown |
| Arena | curiosity | 3 | three lanes appear |
| Kafka | confidence | 4 | replay by offset |
| Pulsar | curiosity / awe | 4 | broker-storage split |
| SQS | relief | 3 | managed queue |
| Verdict | aha | 5 | no universal winner |
| Keeper | clarity | 2 | save card held |
| Ask | warmth | 2 | audience vote + teaser |

## Three hook candidates
1. **Selected — pain / cold open:** “Sale ke din hazaaron orders aa gaye. Aur tumhara database handle hi nahi kar paa raha!”
2. **Question:** “Agar tumhare 3 microservices ek hi event chahte hain, kya tum 3 direct API calls likhoge?”
3. **Verdict:** “Kafka, Pulsar aur SQS same cheez nahi hain — aur galat choice ops ka headache ban sakti hai.”

## Direction cards
| Beat | Shot / staging | Light / grade | Motion | Sound / voice |
|---|---|---|---|---|
| Hook | Extreme close-up on one database cylinder; order packets slam into it | warm amber turns to warning red | overload gauge rises, camera snap-pulls back | low thuds, rising rush; urgent |
| Why | One producer dock, one broker hub, three independent consumer workstations | neutral teal relief | producer releases packet; broker buffers; consumers move independently | soft swish + landing ticks; explanatory |
| Arena | Three parallel elevated lanes in a dark industrial void | blue / violet / amber lane rims | same packet duplicates into three lanes | three distinct soft launch sounds |
| Kafka | A long segmented rail / append-only log, offset markers | cool blue | records append; partition lanes; camera tracks to offset rewind | ticking data swishes; confident |
| Pulsar | Floating stateless broker nodes above separate storage cylinders | violet | broker dispatches while BookKeeper cylinders persist; subscription paths branch | airy split whoosh; curious |
| SQS | Clean AWS-neutral queue chamber, worker doors | amber rim, dark body | message becomes translucent/invisible to other workers; FIFO group moves sequentially | queue click, confirmation ding; relieved |
| Verdict | Three lanes lock into a three-column scoreboard | teal signature accent | only the best-fit row lights per scenario; no winner crown | three restrained confirmation tones |
| Keeper | Flat, screenshot-readable decision card over dimmed 3D world | high contrast | camera settles; hold >=2.5s | near-silence under voice |
| Ask | Three glowing vote pills; distant RabbitMQ silhouette / abstract queue icon | warm finish | pills pop in, next-topic teaser resolves | four quiet bubble pops |

## Truth check / simplifications
- “Broker” is a simplified umbrella term. Kafka is described by its current docs as an event-streaming platform; Pulsar as a distributed messaging and streaming platform; SQS is a managed queue service. They overlap but are not identical product categories.
- Kafka ordering is per partition, not a total order across all partitions. Keyed events are routed to the same partition.
- Kafka replay is possible while retained records remain available; offsets control consumer position.
- Pulsar's brokers and BookKeeper storage are separate architectural layers. Do not imply every Pulsar deployment requires the same metadata-store setup; supported backends and deployment choices vary.
- Pulsar subscription types differ. Shared subscriptions do not guarantee ordering; Key_Shared preserves same-key routing semantics.
- SQS Standard is at-least-once and may duplicate or reorder messages. FIFO preserves order within each message group; message groups enable parallelism across groups.
- SQS visibility timeout makes a received message temporarily invisible; it does not mean the message has been deleted.
- “SQS is easier” is shorthand for AWS operating the queue service, not a claim that application design, retries, idempotency, monitoring or DLQs disappear.
- The e-commerce flood is illustrative, not a measured traffic figure.

## Buildability
- **Verified in existing repo:** Remotion 4, ThreeCanvas, camera rig, text overlays, 60fps Journey composition, controller/service/repository tower donor.
- **Untested:** lanes / arena layout, three simultaneous visual systems, per-lane packet routing, new scoreboard, new colour treatment.
- **Fallback:** use a 2D three-column scoreboard overlay with a single 3D hero packet if 3D lanes fail legibility.

## Direction ledger proposal
| Reel | Layout | Opening | Camera | Grade | Signature | Packets | Transition | Form | Progress |
|---|---|---|---|---|---|---|---|---|---|
| Message Brokers | three parallel lanes | overloaded database macro | top-down crane + fast lateral track | blue/violet/amber lane rims, teal accent | one packet branches into three architectures | same packet cloned into three visual behaviours | hard match-cut into lanes | arena | scoreboard |

**Differences vs last ledgered reel (controller/service/repository):** layout, opening, camera language, grade, signature moment, packet behaviour, transitions, form, progress UI. 9/10 dimensions change. Brand core remains unchanged.
