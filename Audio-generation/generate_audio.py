import argparse
import os
from pathlib import Path

from dotenv import load_dotenv
from elevenlabs import VoiceSettings
from elevenlabs.client import ElevenLabs

PROJECT_ROOT = Path(__file__).resolve().parent.parent
SCRIPT_DIR = Path(__file__).resolve().parent / "reelscript"
OUTPUT_DIR = Path(__file__).resolve().parent / "generatedAudio"
DEFAULT_VOICE_ID = "apPbLeQn5RDkLQYRaA6T"
DEFAULT_MODEL_ID = "eleven_v4"


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate a conversational ElevenLabs v4 voiceover."
    )
    parser.add_argument(
        "script_name",
        nargs="?",
        default="message-brokers",
        help="Script filename or name without .txt (default: message-brokers).",
    )
    parser.add_argument("--model", default=None, help="Override model ID (default: ELEVENLABS_MODEL_ID or eleven_v4).")
    args = parser.parse_args()

    supplied = Path(args.script_name)
    if supplied.name != args.script_name:
        parser.error("Pass only a filename, not a directory path.")
    if supplied.suffix.lower() not in ("", ".txt"):
        parser.error("Script must be a .txt file.")
    name = supplied.stem if supplied.suffix else args.script_name
    script_path = SCRIPT_DIR / f"{name}.txt"
    if not script_path.is_file():
        raise SystemExit(f"Script not found: {script_path}")

    text = script_path.read_text(encoding="utf-8").strip()
    if not text:
        raise SystemExit(f"Script is empty: {script_path}")

    load_dotenv(PROJECT_ROOT / ".env.local")
    api_key = os.getenv("ELEVENLABS_API_KEY")
    voice_id = os.getenv("ELEVENLABS_VOICE_ID", DEFAULT_VOICE_ID)
    model_id = args.model or os.getenv("ELEVENLABS_MODEL_ID", DEFAULT_MODEL_ID)

    if not api_key:
        raise SystemExit("Set ELEVENLABS_API_KEY in the project-root .env.local.")
    if model_id not in {"eleven_v4", "eleven_v4_turbo"}:
        raise SystemExit("This script is tuned for eleven_v4 / eleven_v4_turbo.")

    client = ElevenLabs(api_key=api_key)
    audio = client.text_to_speech.convert(
        voice_id=voice_id,
        model_id=model_id,
        text=text,
        voice_settings=VoiceSettings(
            stability=0.42,
            similarity_boost=0.82,
        ),
    )

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    output_path = OUTPUT_DIR / f"{name}.mp3"
    output_path.write_bytes(b"".join(audio))
    print(f"Saved {model_id} voiceover to {output_path}")
    print(f"Voice ID: {voice_id}")


if __name__ == "__main__":
    main()
