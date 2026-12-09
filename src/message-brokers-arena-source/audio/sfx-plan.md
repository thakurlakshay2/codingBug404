# SFX plan (beat-relative; levels vs voice)
| Beat | Offset | Prompt | Length | Level |
|---|---:|---|---:|---:|
| hook | 0.0 | tense rising crowd rush of digital order packets, no voices | 2.0s | -20 dB |
| hook | 2.0 | heavy low server impact with short metallic rattle | 0.7s | -12 dB |
| why | 0.4 | soft airy camera pull-back whoosh | 0.7s | -20 dB |
| why | 2.2 | three soft data packets landing on separate workstations | 0.8s | -18 dB |
| arena | 0.8 | three quick data swishes branching left centre right | 1.0s | -18 dB |
| kafka | 0.5 | precise ticks as glowing records append to a segmented rail | 1.2s | -22 dB |
| kafka | 2.1 | reverse airy rewind whoosh | 0.8s | -20 dB |
| pulsar | 0.6 | soft split whoosh from broker node to storage cylinders | 0.9s | -20 dB |
| pulsar | 2.2 | deep quiet storage hum | 1.0s | -30 dB |
| sqs | 0.5 | clean UI queue click | 0.3s | -22 dB |
| sqs | 2.0 | short glassy confirmation ding | 0.5s | -16 dB |
| verdict | 0.8 | three restrained confirmation tones, one per lane | 0.8s | -18 dB |
| keeper | 0.0 | near-silence / low room tone | 2.5s | -30 dB |
| ask | 0.5 | three soft bubble pops, spaced | 0.8s | -18 dB |

One loud effect (-14 dB or louder) per beat at most. Duck all effects under voice. Confirm no duplicates with `npm run sfx:plan`. These are prompts; actual generated audio not produced or auditioned in this package.
