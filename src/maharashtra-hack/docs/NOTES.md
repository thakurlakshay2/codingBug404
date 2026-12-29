# NOTES
Topic: Bank of Maharashtra maker-checker + OTP fraud, 14-17 Dec 2026 (developing: check news before posting; all lines say "police ke mutabik" / "report").
Hook options: A (used) "Police ke mutabik, chaar din mein 92 crore nikle. Par har payment pe do log ki approval thi." B "Do log approve karte the... phir bhi 1,113 transfers ho gaye." C "Bank ke paas do chaabi aur OTP tha. Phir bhi 92 crore?"
Quotable line / caption idea: "Jo roles badal sake, wo teesri chaabi hai."
Voice: one ElevenLabs take, voice apPbLeQn5RDkLQYRaA6T, eleven_v4, 558 credits (about $0.11 shown). Not heard by Claude. Transcribed (free); video is timed on that take (62 s, lead-in 0.15 s). To finish: download the MP3 from the flow, then node scripts/mix.mjs --take <mp3> --video out/reel-master-4k60.mp4 --out out/reel-FINAL.mp4. Flow: https://elevenlabs.io/app/flows/n2FoDkIVEtOrfANX2coo
Master: render:master (4K60) on your Mac: npm install, copy fonts (public/fonts already in zip), npm run render:master. Sandbox proved 6 frames at 2160x3840@60.
Ratchet additions: question-chapter chip (Verified to render), ring layout (rendered), money-slab rewind. Never again: none yet.
Sandbox note: FAST flags in dubbing-script.txt compare to an estimator; the cues now follow the real take.

PITFALL (found 21 Dec): in the Claude sandbox, 'remotion render' with --concurrency=2 and --gl=swangle produced frames where the top half of the picture was tiled twice. Use --concurrency=1 (it was also faster: 300 frames in 54 s). Stills (tools/stills.mjs) were never affected. On your Mac, check one rendered frame for the same tiling before posting.
