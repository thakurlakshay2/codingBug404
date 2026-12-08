# Creative direction bible

## Treatment options
1. **The Memory Kitchen** — stylised cinematic restaurant and industrial memory vault; 3D-led; communicates repeated retrieval and short/long routes. Selected.
2. **The Data Heist** — packets racing through a vault; high spectacle but risks obscuring application/database responsibilities.
3. **The City of Requests** — city-scale architecture with roads and warehouses; rich scale but too many visual metaphors for 65 seconds.

## World and assets
A dark architectural stage with a foreground phone, midground Redis memory vault, background primary database server racks. The restaurant metaphor is carried through narration and prop design rather than literal cartoon characters. Assets: `phone-client`, `primary-db-rack-a`, `primary-db-rack-b`, `redis-vault`, `memory-cells`, `request-packet`, `response-packet`, `expiry-pulse`, `invalidation-packet`.

## Palette
- Background: `#070D18`
- Surface: `#111B2A`
- Primary/data request: `#F2A65A`
- Cache hit/success: `#4EE2B8`
- Database/network: `#4A8DFF`
- Stale/error: `#FF5D73`
- Text: `#F4F7FB`; muted: `#7F93AE`

## Materials and lighting
Brushed dark-metal server enclosures (metalness 0.65, roughness 0.28), smoked-glass memory vault, emissive cache cells, restrained bloom via emissive lighting rather than heavy postprocessing. Large soft key from upper right, cool fill from left, warm practicals on data path. Ground plane and fog create depth.

## Camera language
30–38 degree FOV; macro-like push-in for the reveal, lateral tracking across request route, wider framing for app/database/cache relationships, close-up on memory cells during hit/miss, slow pullback for payoff. Camera path is frame-driven and shot-specific. Holds are included around core labels.

## Motion grammar
Data packets travel on eased 3D paths; hit path is shorter and green, miss path travels to primary DB and returns amber. TTL shown as a timed visual decay; invalidation is a red pulse that removes a key. No random movement or uncontrolled simulation.

## Typography
Bricolage Grotesque display and JetBrains Mono technical labels. Font binaries are not included in this delivery, so typography compliance remains blocked pending local font installation. Text safe margins: 72px left/right, 90px bottom.
