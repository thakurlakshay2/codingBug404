# Storyboard — Message Brokers

Design canvas: 1080×1920, 60 fps. 3D stage occupies the middle band; topic strip stays at top; subtitles stay in the lower-middle; bottom 400 px remain clear for platform UI.

| Beat | Story action | Camera | Hero animation | Key narration anchor |
|---|---|---|---|---|
| hook | Sale traffic overwhelms a single backend | Push toward server stack | 24 request capsules converge; server vibrates; coral warning light | “Database choke ho raha hai” |
| buffer | Broker absorbs the burst | Lateral move across producer, buffer, consumers | Capsules enter buffer, then leave at a steadier cadence | “Dono decoupled” |
| split | Same order enters three systems | High pullback | One event branches to three coloured routes; three machines appear | “Kafka, Pulsar aur SQS” |
| kafka | Event log | Macro side track | Three partition rails fill with records; offset marker advances; replay flight reverses | “Replay” |
| pulsar | Split serving/storage | Vertical reveal | Broker nodes hover above three bookies; message capsules cross the separation | “BookKeeper durable messages store karta hai” |
| sqs | Managed queue | Side close-up | Queue capsules wait; one message rises into in-flight state; shutter hides it; timeout returns it | “Visibility timeout” |
| choice | Compare operating models | Pull back to all three | Three machines glow together; no winner badge | “Workload aur operating model” |
| keeper | Saveable heuristic | Locked-off | Three-line card appears; scene dims | Three short recommendation cues |
| ask | Comment prompt | Slow settle | Three plain text pills and next-topic teaser | “Kafka, Pulsar ya SQS?” |

## Planned SFX (beat-relative; keep below voice)
- Hook: low crowd rush (-20 dB), warning blip (-18 dB), one impact (-12 dB max; one loud effect only).
- Buffer: packet swishes (-24 dB), short success ding (-16 dB).
- Split: three soft launch swishes (-22 dB).
- Kafka: record ticks (-24 dB), reverse swish (-20 dB).
- Pulsar: three gentle data pulses (-22 dB).
- SQS: soft latch (-20 dB), return blip (-20 dB).
- Choice: soft pull-back whoosh (-20 dB).
- Keeper: near silence / low room tone (-30 dB).
- Ask: three quiet bubble pops (-18 dB).

These are a sound plan, not generated audio. Use `npm run sfx:plan` and the repository's SFX pipeline after integration.
