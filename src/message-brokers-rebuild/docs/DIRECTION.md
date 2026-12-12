# DIRECTION: Message Brokers — three architectures (9 Dec 2026)

**Value:** Keep: a three-line starting decision card plus the key architectural distinction. Send: the teammate comparing queues and event streams. Follow: next episode, RabbitMQ vs Kafka.
**Form:** Three-architecture case study. The same order event is sent through three different systems; the story is comparison by physical behaviour, not a numbered explainer.
**Feeling:** The viewer moves from overload to “aha, these are different tools,” then leaves with a practical shortlist.
**Signature moment:** One glowing order packet splits into three paths, then each path becomes a different physical machine: Kafka's append-only rails, Pulsar's broker/bookie layers, and SQS's shuttered queue.
**Accent:** Teal `#48D9CF` is the reel's signature accent (mood choice). Product tints: Kafka blue, Pulsar violet, SQS amber; none are claimed as official project colours.

## Emotion map
| Beat | Feeling | Intensity | Turn |
|---|---|---:|---|
| Hook | pressure / urgency | 4 | One backend is visibly overwhelmed |
| Buffer | relief / clarity | 2 | Broker becomes a buffer between producer and consumer |
| Split | curiosity | 3 | One order branches into three architectural paths |
| Kafka | satisfying precision | 4 | Append-only records and offset marker reveal replay |
| Pulsar | aha / separation | 5 | Camera reveals broker layer physically detached from bookies |
| SQS | calm but exact | 4 | Message hides, then returns if not deleted |
| Choice | grounded judgement | 3 | No universal winner |
| Keeper | usefulness | 2 | Three-line decision card held on screen |
| Ask | warmth | 2 | Audience vote and next episode |

## Direction cards
| Beat | Shot / camera | Staging + motion | Light / sound | Voice |
|---|---|---|---|---|
| Hook | Tight three-quarter view, slight handheld drift | Server stack trembles as request capsules converge | Coral warning edge, low crowd rush, one impact | Urgent, then relieved |
| Buffer | Lateral reveal | Producer → central buffer → consumers; packets slow and queue | Teal core light, soft swishes | Clear, reassuring |
| Split | High oblique pullback | Hero event splits toward three distant machines | Three distinct rim tints, three soft launch sounds | Curious |
| Kafka | Macro track along rails | Records append and stay; offset marker moves; replay path runs backwards | Cool blue glints, ticks and reverse swish | Precise, confident |
| Pulsar | Camera lifts from broker nodes to storage cylinders | Broker nodes float above independent bookies; packets travel down the gap | Violet top light, soft data pulses | “Aha” emphasis on separate layers |
| SQS | Side close-up | Queue holds capsules; one message is received, shutter closes, then opens on timeout | Amber pool, quiet latch / return blip | Calm and exact |
| Choice | Pullback to three systems | All three mechanisms remain visible at once | Balanced grade | Decisive, non-hype |
| Keeper | Static, legible card | Scene dims behind card; hold for 2.7 s minimum | Warm teal accent, near-silence | Warm and useful |
| Ask | Slow settle | Three plain-text choices, no logos | Gentle pop sequence | Friendly |

## Three directions considered
1. **Winner — orbital case study:** one event fans out into three distinct physical mechanisms; camera travels between them. Strongest story fit and the best chance to show architecture without diagrams.
2. Flat three-column comparison board: rejected because it makes the video a table, not a story.
3. One long queue corridor: rejected because it repeats the previous Journey visual grammar and hides the structural differences.

## Buildability
- Verified levers reused as patterns: Remotion frame-driven animation, ThreeCanvas, RoundedBox geometry, physical materials, additive glow sprites, camera keyframes, cue-anchored packet flights, CSS overlays.
- New / unverified levers: orbital comparison staging, the new Kafka/Pulsar/SQS hero geometry and the new camera route. Verified fallback: each machine is still independently staged and readable in a static close-up.
- No full master render in the sandbox. The creator renders 4K60 locally per the SOP.

## Truth guardrails
- No vendor logos or product icon shapes.
- The three physical machines are explanatory metaphors, not literal hardware diagrams.
- SQS visibility timeout is shown as temporary hiding, not deletion.
- Pulsar's metadata store is omitted from the main shot for clarity and called out in `facts.md`.
