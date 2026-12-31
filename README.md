# Internet Journey Reel (Remotion + Three.js, 3D)

Topic: **what happens when you type google.com and press Enter** (WiFi router, DNS, TCP handshake, HTTPS, request and response, page render). 1080 x 1920, 30 fps, about 58 seconds, Hinglish kinetic subtitles.

## Run it on your Mac

You need Node.js 18 or newer.

```
cd ~/Downloads/internet-journey-reel      # the folder you extracted into
npm install
npm run studio                            # live preview in the browser
npm run render                            # writes out/internet-journey.mp4
npm run subtitles                         # writes out/subtitles.srt and out/dubbing-script.txt
```

The first render downloads a small headless Chrome. That needs internet once.

If the video comes out black or the 3D is missing, open `remotion.config.ts` and change `'angle'` to `'swangle'` (software 3D, slower but works everywhere).

Fonts (Bricolage Grotesque, JetBrains Mono) are bundled in `public/fonts`, so you do not install anything.

## Where things are

| File | What it controls |
|---|---|
| `src/script.json` | Every subtitle line and its seconds. Words between `*stars*` get the accent color. **The only file you edit to change the story's wording or timing.** |
| `src/timeline.ts` | Reads the script, builds cue and word timings, holds the color palette |
| `src/camera.ts` | Station positions (`POS`) and the camera move for each beat (`KEYS`) |
| `src/scene/flights.ts` | Every packet: from, to, start and end seconds, color, label |
| `src/scene/World.tsx` | The 3D objects: phone, router, DNS, server, tunnel and lock, stars, grid |
| `src/scene/phoneScreen.ts` | What the phone screen shows (typing, loading, the page assembling) |
| `src/Overlay.tsx` | 2D layer: kinetic subtitles, step chip, hook title, comment prompt |
| `scripts/make-subtitles.mjs` | Builds the SRT and dubbing script from `script.json` |

## Change the topic

1. Rewrite the beats in `src/script.json` (keep ids that the code refers to, or update `camera.ts`, `flights.ts` and `Overlay.tsx` to the new ids).
2. Move or replace stations in `camera.ts` and `World.tsx`.
3. Edit the packets in `flights.ts` so their times follow the new cues.
4. Run `npm run subtitles` again.

If you change a cue's seconds, the animation timings in `flights.ts` and `World.tsx` are written as offsets from the beat start, so check that packets still land inside their cue.

## Subtitles and dubbing

Subtitles are burned into the video (kinetic, word by word). `npm run subtitles` also gives a normal SRT for CapCut and a dubbing script with the seconds per line. The SRT follows the same `script.json` the video uses.

## Additional composition: message broker

The separate Message Broker story lives under `src/message-broker/`, with its
scene helpers, script, documentation, and audio files kept in that namespace.
Its fonts and supplied preview are under `public/message-broker/`; subtitle
generation is isolated in `scripts/message-broker/`. Nothing in the original
Internet Journey reel is replaced.

Run `npm run studio` and select `MessageBroker` (60 fps) or
`MessageBrokerPreview` (30 fps). Dedicated commands:

```sh
npm run subtitles:message-broker
npm run render:message-broker:preview
npm run render:message-broker:master
```

## Additional composition: Maharashtra Hack

The Bank of Maharashtra story is isolated under `src/maharashtra-hack/`, with
its creative notes in `src/maharashtra-hack/docs/`. Select `MaharashtraHack`
(60 fps) or `MaharashtraHackPreview` (30 fps) in Remotion Studio. To render a
preview:

```sh
npx remotion render src/index.ts MaharashtraHackPreview out/maharashtra-hack-preview.mp4 --scale=0.5 --gl=angle
```

## Additional composition: Microsoft outage

The Azure/Microsoft outage story is isolated under
`src/microsoft-outage/`, with its source script and notes kept in that
namespace. Select `MicrosoftOutage` (60 fps) or `MicrosoftOutagePreview`
(30 fps) in Remotion Studio. To render a preview:

```sh
npx remotion render src/index.ts MicrosoftOutagePreview out/microsoft-outage-preview.mp4 --scale=0.5 --gl=angle
```

## Generate voiceover audio

The standalone ElevenLabs script reads a plain-text voiceover from `Audio-generation/reelscript/` and saves an MP3 with the same base filename in `Audio-generation/generatedAudio/`.

From the project root, install its Python dependencies and create your local environment file:

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r Audio-generation/requirements.txt
cp .env.example .env.local
```

Set your ElevenLabs API key in `.env.local`:

```text
ELEVENLABS_API_KEY=your_real_api_key
```

Put your voiceover text in a file such as `Audio-generation/reelscript/my-reel.txt`, then run:

```sh
python Audio-generation/generate_audio.py my-reel
```

You can pass the script name with or without `.txt`. The output will be `Audio-generation/generatedAudio/my-reel.mp3`. Use a filename only (no directory path). The script uses voice ID `21m00Tcm4TlvDq8ikWAM` and model `eleven_v3`.

`.env.local` and generated MP3s are git-ignored; never put a real API key in a committed file.

## Safe zones (Instagram)

Step chip: top 200 px. Captions: 1130 to 1460 px from the top. The bottom 400 px is kept free for Instagram's own buttons and caption. These numbers are common creator advice, not official figures, so check on your phone.

## Licence

Remotion's free licence covers individuals and teams of up to 3 people, including commercial use (per the Remotion licence page when this was built). Check the current terms yourself before relying on it.

## Simplifications in the story

This is the teaching version. Real browsers also use caches, HSTS, several DNS hops, and HTTP/3 over QUIC (which does not do a separate TCP handshake). The IP shown (`142.250.x.x`) is only an example.
