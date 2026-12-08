import argparse
import os
from pathlib import Path

from dotenv import load_dotenv
from elevenlabs.client import ElevenLabs


PROJECT_ROOT = Path(__file__).resolve().parent.parent
SCRIPT_DIR = Path(__file__).resolve().parent / "reelscript"
OUTPUT_DIR = Path(__file__).resolve().parent / "generatedAudio"
VOICE_ID = "21m00Tcm4TlvDq8ikWAM"
MODEL_ID = "eleven_v3"
PLACEHOLDER_API_KEY = "your_elevenlabs_api_key_here"


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate an ElevenLabs voiceover from a text file in Audio-generation/reelscript."
    )
    parser.add_argument(
        "script_name",
        help="Script filename or name without the .txt extension (for example: my-reel)",
    )
    args = parser.parse_args()

    provided_name = args.script_name
    script_path_arg = Path(provided_name)
    if script_path_arg.name != provided_name:
        parser.error("Pass only a script filename, not a directory path.")
    if script_path_arg.suffix.lower() not in ("", ".txt"):
        parser.error("Script files must be plain text with a .txt extension.")

    script_name = script_path_arg.stem if script_path_arg.suffix else provided_name
    if not script_name or script_name in {".", ".."}:
        parser.error("Provide a valid script filename.")

    script_path = SCRIPT_DIR / f"{script_name}.txt"
    if not script_path.is_file():
        raise SystemExit(f"Script not found: {script_path}")

    text = script_path.read_text(encoding="utf-8").strip()
    if not text:
        raise SystemExit(f"Script is empty: {script_path}")

    load_dotenv(PROJECT_ROOT / ".env.local")
    api_key = os.getenv("ELEVENLABS_API_KEY")
    if not api_key or api_key == PLACEHOLDER_API_KEY:
        raise SystemExit(
            "Set ELEVENLABS_API_KEY to your ElevenLabs API key in the project-root .env.local file."
        )

    client = ElevenLabs(api_key=api_key)
    audio = client.text_to_speech.convert(
        voice_id=VOICE_ID,
        model_id=MODEL_ID,
        text=text,
    )

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    output_path = OUTPUT_DIR / f"{script_name}.mp3"
    output_path.write_bytes(b"".join(audio))
    print(f"Saved audio to {output_path}")


if __name__ == "__main__":
    main()
