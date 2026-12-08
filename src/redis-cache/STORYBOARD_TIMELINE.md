# Storyboard and timeline

| Shot | Time | Frames | Narrative | Camera / visible action |
|---|---:|---:|---|---|
| S01 Hook | 0–6s | 0–179 | App feels slow | Dolly from wide into phone; request pulse launches |
| S02 Problem | 6–16s | 180–479 | Repeated menu requests burden DB | Tracking move from client toward server racks; repeated amber packets |
| S03 Reveal | 16–26s | 480–779 | Redis is a nearby memory layer | Vault reveal, orbit/push-in, cells illuminate |
| S04 Hit/Miss | 26–39s | 780–1169 | Miss fetches DB and populates cache; hit returns from Redis | Two distinct routes; camera shifts from long route to short route |
| S05 Freshness | 39–52s | 1170–1559 | TTL and invalidation | Macro on key decay; red invalidation packet removes old cache entry |
| S06 Payoff | 52–65s | 1560–1949 | Redis complements primary DB | Pullback reveals client, cache and DB working together |

All shots are 30fps. Numeric camera keyframes and packet events are defined in `src/redis-cache/data/timeline.ts` and consumed by the 3D scene. Subtitle timings are estimated, not voice-recording verified.
