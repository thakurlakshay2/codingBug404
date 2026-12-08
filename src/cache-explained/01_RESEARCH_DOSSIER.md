# Research dossier — Cache

## Scope
Explain cache and why it exists, using cache-aside as the single worked pattern. Excludes Redis internals, CPU cache hierarchy, CDN deep dive, eviction algorithms and write-through/write-behind.

## Technical explanation
A cache is a high-speed storage layer holding a subset of data so repeated requests can reuse previously retrieved or computed values rather than repeatedly accessing a slower primary source. Caches are often memory-backed and usually temporary; the database remains the durable source of truth in this story.

### Claim ledger
| ID | Claim | Source | Use / caveat |
|---|---|---|---|
| C01 | Reusing cached responses can avoid another trip to the origin. | MDN HTTP caching: https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Caching | App example is an analogy, not a claim about Swiggy internals. |
| C02 | Cache reduces repeated primary-store access and can improve retrieval performance. | AWS caching overview: https://aws.amazon.com/caching/ | Avoid absolute speed promises. |
| C03 | Cache is a high-speed layer storing a subset, commonly transient, of primary data. | AWS caching overview | Do not say all caches are RAM-only. |
| C04 | Hit means present; miss means absent and requires fallback in cache-aside. | AWS best practices: https://aws.amazon.com/caching/best-practices/ ; Redis docs: https://redis.io/docs/latest/develop/use-cases/cache-aside/ | Hit/miss definitions are specific to the requested key. |
| C05 | Cache-aside checks cache, fetches from primary on miss, then populates cache. | Redis cache-aside docs | This is the chosen pattern, not the only caching pattern. |
| C06 | TTL bounds how long an entry remains; invalidation is used when underlying data changes. | Redis cache-aside docs; https://redis.io/docs/latest/develop/use-cases/cache-aside/redis-py/ | TTL alone does not guarantee immediate consistency. |
| C07 | Caching trades freshness/complexity against faster reads and lower primary load. | Redis cache consistency: https://redis.io/blog/cache-consistency-strategies/ | Summarize as speed vs freshness. |

## Worked example
A request asks for restaurant menu item 42. Cache contains no key: MISS. Backend reads the database, returns the item, and stores it in cache with a TTL. A later request for the same key finds it: HIT. If the price changes in the database, the cached value can remain old until expiry or explicit invalidation.

## Misconceptions to avoid
- Cache is not always Redis; browser, CDN, application and CPU caches also exist.
- Cache is not necessarily permanent storage or the source of truth.
- A cache hit is not guaranteed on every request.
- TTL does not mean the value is guaranteed fresh until the exact expiry instant across all systems.
- The Swiggy example is a relatable hypothetical; no claim is made about its actual backend.

## Simplification ledger
- One cache tier is shown; real systems may have browser, CDN, local and distributed caches.
- One key/value is shown; real cache keys, serialization, eviction, concurrency and failure handling are omitted.
- A simple cache-aside flow is shown; alternative patterns exist.

## Not established
No public source here verifies Swiggy's internal caching architecture or specific latency numbers. No benchmark claim is used.

## Visual teaching opportunities
Repeated long database trip vs short cache path; empty-cache miss; populate; subsequent hit; stale price vs TTL/invalidation.
