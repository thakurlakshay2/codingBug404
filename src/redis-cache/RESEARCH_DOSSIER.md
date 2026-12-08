# Research dossier — Redis cache

## Definition
Redis is an in-memory data structure store. In a cache-aside architecture, the application checks Redis first, reads the primary data store on a miss, then writes the fetched value into Redis for subsequent requests.

## Claim ledger
| ID | Claim | Source | Caveat |
|---|---|---|---|
| C01 | Redis is an in-memory data structure store used for caching and other workloads. | https://redis.io/about/ | Redis is broader than a cache. |
| C02 | Cache-aside checks Redis, falls back to the primary DB on miss, then populates Redis. | https://redis.io/docs/latest/develop/use-cases/cache-aside/ | The application manages both stores. |
| C03 | TTL bounds how long a cached value can remain available before expiry. | https://redis.io/docs/latest/develop/use-cases/cache-aside/redis-py/ | TTL is not a guarantee that data is always fresh during the TTL window. |
| C04 | On a write, invalidating the cache key allows the next read to reload from the primary store. | https://redis.io/docs/latest/develop/use-cases/cache-aside/ | Ordering and concurrent writes still require care. |
| C05 | Cache hit ratio and eviction are useful cache health metrics. | https://redis.io/docs/latest/operate/rs/monitoring/observability/ | The ideal hit ratio depends on workload. |
| C06 | Redis can also be used for sessions, leaderboards, rate limiting and messaging. | https://redis.io/tutorials/what-is-redis/ | Reel only briefly references product catalog, user profile and session use cases. |

## Worked example
Key: `product:menu:42`.
1. App receives `GET /menu/42`.
2. App executes Redis `GET product:menu:42`.
3. If present, return cached menu (cache hit).
4. If absent, read the primary database, then `SET product:menu:42 <value> EX 300` (cache miss and population; 300 seconds is illustrative, not a universal recommendation).
5. If menu 42 changes, update the primary record and delete `product:menu:42` so the next request reloads it.

## Misconceptions
- Redis is not synonymous with caching; it is a general in-memory data structure store.
- A cache miss is normal, not an error.
- TTL alone does not make every read perfectly fresh.
- A cache can reduce repeated database reads, but it introduces memory, invalidation, eviction and consistency considerations.
- Redis is not automatically the source of truth; in this story the primary database remains the durable source.

## Visual opportunities
A glowing memory vault beside a database kitchen; a first request travels to the database and seeds the vault; the next request takes the short path; an expiry countdown dissolves a key; an update pulse removes the stale key.

## Source register
Official Redis documentation: `https://redis.io/about/`, `https://redis.io/docs/latest/develop/use-cases/cache-aside/`, `https://redis.io/docs/latest/develop/use-cases/cache-aside/redis-py/`, `https://redis.io/docs/latest/operate/rs/monitoring/observability/`, accessed 2026-12-06.
