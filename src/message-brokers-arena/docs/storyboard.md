# Storyboard — Message Brokers
**Format:** 9:16, 1080x1920 authored / 2160x3840 4K master, 60fps  
**Estimated duration:** ~67 seconds before voice sync. Final duration is determined by generated clips.

| Beat | Approx. start | Camera / shot | Objects and action | Overlay | SFX |
|---|---:|---|---|---|---|
| Hook | 0s | macro push-in on database | Order packets slam into one cylinder; gauge climbs; screen tremor | “DATABASE OVERLOADED” | packet rush, low impact, warning pulse |
| Why | 9s | pull-back to reveal system | producer -> broker buffer -> three consumer workstations; consumer pace differs | “DECOUPLING” | launch swish, three soft landings |
| Arena | 18s | crane / top-down | one order packet splits into three identical packets, one per lane | “SAME EVENT. 3 SYSTEMS.” | three launches |
| Kafka | 22s | lateral track | segmented append-only log; partition labels P0/P1/P2; same-key packets follow same lane; offset marker rewinds | “DURABLE LOG / PARTITIONS / REPLAY” | ticks, rail glide, rewind whoosh |
| Pulsar | 34s | orbit / slight dolly | stateless broker nodes dispatch packets to separate BookKeeper storage cylinders; subscription paths branch | “BROKER ≠ STORAGE” | split whoosh, storage hum |
| SQS | 45s | stable frontal | managed queue chamber; worker receives message; message dims while invisible; FIFO group advances in sequence | “STANDARD / FIFO / VISIBILITY TIMEOUT” | queue click, confirmation ding |
| Verdict | 55s | wide symmetrical | three lanes align; scoreboard lights “fit” by use case, no winner podium | “NO UNIVERSAL WINNER” | three restrained dings |
| Keeper | 61s | locked, flat readable | dim 3D world behind card | three-line decision card | near silence under voice |
| Ask | 65s | gentle push to vote pills | Kafka / Pulsar / SQS pills; next episode teaser | “RABBITMQ vs KAFKA NEXT” | soft bubble pops |

## Visual truth rules
- Kafka is a log: show appended records and offsets, not messages disappearing after consumption.
- Kafka ordering visual applies per partition only; do not show a global single-file order across all partitions.
- Pulsar storage separation is represented by broker nodes above distinct BookKeeper cylinders; this is a simplified architecture metaphor.
- SQS visibility timeout is a temporary invisibility state, not deletion.
- FIFO order is shown within one message group; separate groups can move in parallel.
- All numbers in the opening are illustrative; avoid numeric traffic labels unless prefaced with “maan lo”.
