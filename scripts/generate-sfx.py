import os
from pathlib import Path

import requests

API_KEY = os.environ.get("ELEVENLABS_API_KEY")
URL = "https://api.elevenlabs.io/v1/sound-generation"

CUES = [
    {"id": 1, "start_sec": 0.0, "text": "Subtle, low-volume soft digital ambient whoosh, quiet UI startup, clean and modern", "duration_seconds": 1.5},
    {"id": 2, "start_sec": 2.5, "text": "Medium-crisp soft mechanical keyboard enter click, short, clean, tactile", "duration_seconds": 0.5},
    {"id": 3, "start_sec": 7.4, "text": "Medium-level smooth digital whoosh, single data packet launching, soft electronic", "duration_seconds": 1.1},
    {"id": 4, "start_sec": 13.6, "text": "Subtle, low-volume soft rising digital inquiry tone, gentle UI question cue", "duration_seconds": 0.6},
    {"id": 5, "start_sec": 17.2, "text": "Medium-level light data stream whoosh, fast clean electronic sweep", "duration_seconds": 1.3},
    {"id": 6, "start_sec": 20.8, "text": "Medium-level soft positive confirmation chime followed by a clean data return whoosh", "duration_seconds": 1.7},
    {"id": 7, "start_sec": 23.6, "text": "Medium-level three distinct soft digital handshake tones in sequence, subtle UI pulses", "duration_seconds": 2.5},
    {"id": 8, "start_sec": 30.2, "text": "Crisp, slightly punchy metallic lock click with a soft secure digital lock engaging sound", "duration_seconds": 1.0},
    {"id": 9, "start_sec": 33.5, "text": "Medium-level encrypted data stream, deeper digital whoosh with subtle coded texture", "duration_seconds": 2.5},
    {"id": 10, "start_sec": 37.2, "text": "Medium-level clean short HTTP request whoosh, crisp UI transition", "duration_seconds": 1.0},
    {"id": 11, "start_sec": 40.5, "text": "Medium-level three soft layered data arrival tones with slightly varied pitch, spaced cleanly", "duration_seconds": 3.5},
    {"id": 12, "start_sec": 47.5, "text": "Punchy, high-energy satisfying soft digital burst, page load complete with gentle success chime", "duration_seconds": 1.5},
    {"id": 13, "start_sec": 50.2, "text": "Subtle, low-volume soft ambient settle, gentle fade-out texture", "duration_seconds": 1.0},
    {"id": 14, "start_sec": 53.5, "text": "Subtle, low-volume gentle UI pop, soft clean notification blip", "duration_seconds": 0.6},
]


def main():
    if not API_KEY:
        raise SystemExit("Set ELEVENLABS_API_KEY before running this script.")

    try:
        from pydub import AudioSegment
    except ImportError as error:
        raise SystemExit("Install pydub first: python3 -m pip install pydub") from error

    output_dir = Path("sfx_clips")
    output_dir.mkdir(exist_ok=True)
    master = AudioSegment.silent(duration=56000)

    for cue in CUES:
        response = requests.post(
            URL,
            headers={"xi-api-key": API_KEY, "Content-Type": "application/json"},
            json={
                "text": cue["text"],
                "duration_seconds": cue["duration_seconds"],
            },
            timeout=60,
        )
        response.raise_for_status()

        clip_path = output_dir / f"cue_{cue['id']:02d}_{cue['start_sec']}s.mp3"
        clip_path.write_bytes(response.content)

        clip_audio = AudioSegment.from_mp3(clip_path)
        master = master.overlay(clip_audio, position=int(cue["start_sec"] * 1000))

    master.export("full_sfx_track.mp3", format="mp3")
    print("Saved individual clips in sfx_clips/ and combined full_sfx_track.mp3")


if __name__ == "__main__":
    main()