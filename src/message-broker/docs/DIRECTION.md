# DIRECTION: Message Brokers (11 Dec 2026)
**Feeling:** "mere saath bhi hua hai" (dard), phir dread jab sab girta hai, phir relief, aur end mein bechaini.
**Signature moment:** ek chhota Email box so jaata hai aur poora order system toot kar bikhar jaata hai.
**Story:** hero = tumhara Rs 999 order. Villain = wait karna.

## Emotion map
| Beat | Feeling | 1-5 | Turn |
|---|---|---|---|
| hook | shock | 5 | success screen slam hoke FAILED |
| chain | boredom | 2 | spinner |
| crash | panic, phir sannata | 5 | email sleeps |
| broker | relief, wonder | 4 | broker upar se utarta hai |
| why | confidence | 3 | teen proof |
| sqs, kafka, pulsar | curiosity | 3 | Kafka rewind, Pulsar broker blast |
| verdict | control | 2 | save card |
| cliff | suspense | 5 | doosra coin |

## Candidates
| # | Look | Fit | Distinct | Buildable | Muted | Total |
|---|---|---|---|---|---|---|
| 1 | Har act ka apna set aur rang, order hero | 5 | 5 | 3 | 4 | 17 |
| 2 | Ek lamba post office, camera tracking | 3 | 3 | 4 | 4 | 14 |
| 3 | Split screen: with vs without broker | 4 | 4 | 2 | 3 | 13 |
Winner: 1.

## Direction cards
| Beat | Shot | Light | Motion / object | Sound |
|---|---|---|---|---|
| hook | close, snap pull-back | green to red | glitch, shards, shake | buzz, glass |
| chain | high angle drifting down | cold blue | links draw one by one | clock |
| crash | push in, hard pull-back | red vignette | blocks fall, chain rings | power-down |
| broker | low wide, settles | gold beam | drop-in, envelopes queue then drain | impact, chime |
| why | one idea per shot | green | snap, 110-dot funnel, split | snap, rush, zap |
| sqs | side swing | amber | conveyor, shred | hum, shredder |
| kafka | side pan | blue | log tiles, cursors, rewind | tape scrub |
| pulsar | top-down to level | violet | two floors, broker blows up | burst, snap |
| cliff | slow push, freeze | red | coin twice, cracked glass | alarm |

## Levers
Built and seen in stills: sky tint per act, camera shake, FOV change, shards, swarm (110 dots), vignette, light-streak cuts, new layout.

## Truth check
- Blocks bikharna aur glass crack visual exaggeration hai.
- Real apps mein payment confirm aam taur par synchronous hi rehta hai. Broker side kaam (SMS, email, invoice) ke liye hota hai.
- "Email down to order fail" ek kharab synchronous design ka example hai, har system ka nahi.
- SQS Standard at-least-once hai: message dobara aa sakta hai. "Delete" worker ke successful processing ke baad hota hai.
- "AWS server sambhale" queue ke liye hai; workers tumhare hi hain.
- Kafka padhne par delete nahi karta, par retention ke baad data hat sakta hai.
- Pulsar by default acknowledged messages delete karta hai jab tak retention set na ho.
- Save card starting point hai, final rule nahi (Kafka multi-region bhi kar sakta hai, Pulsar replay bhi).

## Ledger row
act-based sets | success screen slam | per-act moves + shake | colour per act | system collapse | envelopes | light streak.
Pichli reel se saare dimensions alag.
