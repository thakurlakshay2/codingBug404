# Storyboard — Kafka vs Pulsar vs SQS (Visual Redesign v3)

**Format:** 9:16, 1080×1920 authored / 2160×3840 4K master, 60fps  
**Cue timeline:** 73.6 seconds + 1.2-second tail. Exact starts are derived from `script.json`, not hand-maintained here.

| Beat | Shot / camera | Objects and action | Screen-space overlay | Narration anchor |
|---|---|---|---|---|
| Hook | Oblique macro on server rack, ease back | Customer silhouettes behind rack; packets converge; overload gauge rises; one restrained shudder | Title above stage; subtitles below stage | `hook[1]` for incoming order burst |
| Why | Stable three-quarter wide | Producer terminal → broker buffer → three independent consumer terminals; different drain rates | Chapter title; no in-scene labels | `why[0]` producer/buffer; `why[1]` consumer throughput |
| Arena | Elevated three-quarter view | One event branches into three separated raised lanes | Three lanes stay inside stage bounds | `arena[0]` same event / three systems |
| Kafka | Lateral close-up | Three retained partition rails; records append; offset marker moves; replay packet travels backwards | Title identifies append/retain/replay | `kafka[1]` append; `kafka[2]` offset and replay |
| Pulsar | Front three-quarter view | Broker nodes occupy upper tier; BookKeeper storage drums sit below; packets descend between layers | Title identifies broker/storage split | `pulsar[1]` dispatch and persistence |
| SQS | Side angle, queue and worker in one shot | Managed queue, message becomes translucent during visibility timeout, then acknowledgement completes it | Title states visibility timeout is not deletion | `sqs[3]` hide/visibility action |
| Verdict | Calm symmetrical wide | Three compact system miniatures behind a dark scoreboard; Kafka, Pulsar and SQS rows light as each fit is narrated; no winner crown | No universal winner | `verdict[1]` and `verdict[2]` use-case summary |
| Keeper | Locked stage | 3D scene dims; decision card occupies the stage | Screenshot-friendly comparison card | `keeper[0]` ordering, retention and operations |
| Ask | Locked stage, minimal backdrop | Vote chips resolve and hold; next-topic tag appears | Three choices + RabbitMQ vs Kafka | `ask[0]` vote; `ask[1]` next episode |

## Stage layout

| Zone | Pixel range | Rule |
|---|---:|---|
| Topic | 90–150 | Persistent topic strip |
| Chapter | 218–300 | Title + one short explanatory line |
| 3D stage | 360–1120 | All world geometry clipped to this band |
| Captions | 1160–1460 | One full cue line; no 3D objects behind it |
| Bottom safe area | 1460–1920 | Quiet for Instagram UI |

## Shot QA points

- Hook: packet arrivals land on the rack, not behind the title; server front and side planes must both read.
- Why: producer, broker and consumers are visually separated; packet route is continuous.
- Arena: lanes do not intersect; three packet copies arrive at their own architecture.
- Kafka: retained records remain visible after append; offset replay is not shown as deletion.
- Pulsar: broker tier and storage tier are visibly separate.
- SQS: message translucency is temporary and visibly distinct from deletion/acknowledgement.
- Verdict/keeper/ask: no object intrudes into text or vote-chip bounds.
