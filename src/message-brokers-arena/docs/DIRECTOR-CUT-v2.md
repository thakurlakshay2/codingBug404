# Director's Cut v2 — visual logic

## Dramatic spine
1. **Pressure:** a sale-day burst arrives from many customers; the database visibly buckles.
2. **Relief:** the broker becomes a buffer between producers and consumers. Packets queue; workers drain the queue at different rates.
3. **Choice:** one event branches into three distinct architectures.
4. **Proof:** Kafka retains an append-only log and allows offset-based replay; Pulsar separates broker and BookKeeper storage; SQS demonstrates temporary invisibility during visibility timeout.
5. **Decision:** no winner podium. The audience gets a workload-based decision card.

## Director's rules
- Every packet has a visible origin and destination.
- A packet must not teleport: it travels along an animated path.
- Every motion communicates state: arrival, buffering, dispatch, persistence, replay, visibility or acknowledgement.
- Camera motion follows the active subject, then settles for technical detail.
- Captions are timed from `script.json`; they are not a separate source of truth.
- No claim that Kafka/Pulsar/SQS is universally fastest or cheapest.
- Kafka ordering is per partition; replay depends on retained records.
- Pulsar's broker and storage separation is a simplified architecture representation.
- SQS Standard can deliver duplicates and does not guarantee strict order; FIFO ordering is within a message group.
- Visibility timeout is temporary invisibility, not deletion.

## Visual upgrades over v1
- Three-dimensional customer silhouettes and a recognisable database tower.
- Packet flights are interpolated along explicit source/destination paths with easing.
- Buffer slots illuminate as messages arrive.
- Three consumer pods animate at different rates.
- Kafka is shown as a persistent multi-partition log with an offset marker that can rewind.
- Pulsar brokers sit physically above a separate BookKeeper storage tier.
- SQS shows a message becoming translucent while invisible, then a worker receiving it.
- A held decision card makes the final recommendation screenshot-friendly.

## Audio direction
The voiceover is written for a human explanation, not a speed-read:
- A scene-setting opening before the technical explanation.
- Breathable phrases and thought transitions.
- A little urgency in the overload beat, calm explanation in the architecture beats.
- Stronger emphasis only on terms that need to stick.
- Quiet, reflective verdict; warm CTA.
- The script uses Eleven v4 audio tags and punctuation, not SSML break tags.
