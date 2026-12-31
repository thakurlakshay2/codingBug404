# Azure whodunit: notes

## Direction
Format: detective case file (viewer guesses the culprit). Signature shot: the sleeping bug waking inside one opened server.
Look: night server hall seen from above, racks change colour as the incident moves, evidence cards, IST incident clock, departure board.

## Facts used
- Impact 17:20 UTC 13 Dec (22:50 IST); scan ended ~18:25 UTC; manual recovery from 22:13 UTC; all storage back 11:55 UTC 14 Dec (~18.5 h).
- Authorised internal security scan triggered a dormant Host Agent defect; affected servers were kept offline until verified healthy.
- 25 dependent services; no evidence of attack; permanent fix expected April 2027; future scans roll out gradually.
- IndiGo cancelled 287 flights on 14 Dec (India's civil aviation ministry, via GeekWire).
Sources: geekwire.com/2026/microsoft-says-its-own-security-scan-set-off-sundays-azure-storage-outage/ ; uctoday.com/azure-storage-outage-security-scan-host-agent ; liberationtek.com/news/azure-outage-storage-failure-december-2026/
The official Microsoft review (tracking ID YG6T-SK8) was not opened directly.

## Simplifications
- Cable cut and new update are ruled out because the stated cause is the scan; the sources did not address them one by one.
- Rack count, share of red racks, bug creature and departure board routes are illustrations.

## Voice
Voice apPbLeQn5RDkLQYRaA6T, eleven_v4, one take, 608 credits, 64.6 s. Not listened to by Claude.
Add it: put the MP3 at 0:00 (no trim, no speed change), or
cd reel && node scripts/mix.mjs --take ~/Downloads/voice.mp3 --video out/reel-1080p30.mp4 --out out/reel-FINAL.mp4
4K60: cd reel && npm install && npm run render:master
