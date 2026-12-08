# Script package

## Concept options
1. **Repeat Swiggy order / remembered answer** — everyday Indian app context; reveals cache as reuse. Selected.
2. **College canteen token counter** — repeated lookup at counter vs nearby prepared slip; memorable but less direct for software.
3. **Cricket score refresh** — cached scoreboard vs live score; freshness caveat strong but can confuse cache with live streaming.

## Hook options
- “Kal raat Swiggy pe restaurant khola. Aaj phir khola… kuch cheezein fatafat load. Kaise?” (selected; everyday curiosity)
- “Har baar database se poochoge, toh app slow hoga.” (direct problem; less curiosity)
- “Backend mein ek shortcut hota hai jo baar-baar ka kaam bachata hai.” (technical intrigue; weaker visual)

## Narrative structure
Hook → repeated database cost → memory analogy → cache hit/miss → cache-aside fill → stale data / TTL → takeaway + CTA.

## Final narration
Kal raat Swiggy pe restaurant khola. Aaj phir app khola… aur kuch cheezein fatafat load!

Har baar app ko database se poochna pade, toh time bhi lagega… aur database pe load bhi badhega.

Yahin aata hai CACHE. Socho, tum baar-baar dost se same sawaal poochne ke bajaye, answer yaad rakh lo.

App bhi pehle cache check karta hai. Data mil gaya? Cache hit! Seedha fast response. Nahi mila? Cache miss.

Miss hua toh database se data aata hai, app usse cache mein rakh deta hai. Agli baar wahi request aaye, toh jaldi mil sakta hai.

Par twist hai: price ya restaurant status change ho gaya, aur cache purana data dikha raha hai? Isliye TTL aur cache invalidation zaroori hain.

Toh cache ka funda: speed badhao, database ka load ghatao… bas freshness ka dhyaan rakho. Backend ka next concept kya samjhein?

## Beat map
See `data/script.json`; all timings are ESTIMATED pending voice recording.

## Pronunciation
Cache: “cash”; database: “day-tuh-base”; TTL: say “T-T-L” or “time to live”; invalidation: “in-va-li-day-shun”.

## CTA
“Backend ka next concept kya samjhein?”

## Factual review
Every technical sentence maps to C01–C07 in the research dossier. The delivery-app hook is explicitly illustrative, not an assertion about Swiggy's internals.
