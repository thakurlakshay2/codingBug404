# Message Brokers — production notes

- **Accent:** `#38d6c6`, a mood/signature tint chosen for this reel; not a claimed Kafka, Pulsar or AWS brand colour.
- **Lane identifiers:** Kafka blue `#5aa9ff`, Pulsar violet `#b49bff`, SQS amber `#ffc24a`. These are editorial visual identifiers, not official product palettes. Amber is restricted to SQS's rim, packet and label accents so it does not become the error state.
- **Semantic colours:** LOW/network `#5aa9ff`, MID/request/caution `#ffc24a`, HIGH/error `#ff6b81`, OK/success `#3ddc97`.
- **Brand assets:** no product logos, wordmarks or mascots are used.
- **Composition:** existing `MessageBrokersArena` registry entry is retained. `Journey.tsx` uses the branch's existing `FontGate` and `@react-three/drei` dependency.
- **Audio:** this visual-only pass does not change the narration, voice generation or SFX mix.
