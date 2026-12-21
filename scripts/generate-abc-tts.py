#!/usr/bin/env python3
"""Generate reviewable Indonesian WAV voice assets with a local Piper install.

This script does not download models, contact hosted APIs, or create consonant
phoneme clips. It expects the user to provide a reviewed local ONNX model/config.
"""
import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
ALPHABET = json.loads((ROOT / "games/abc-learning/data/alphabet.json").read_text(encoding="utf-8"))
LETTER_NAMES = ["a", "be", "ce", "de", "e", "ef", "ge", "ha", "i", "je", "ka", "el", "em", "en", "o", "pe", "ki", "er", "es", "te", "u", "ve", "we", "eks", "ye", "zet"]
VOWELS = ["a", "i", "u", "e", "o"]
SYLLABLES = [f"{c}{v}" for c in "bmpks" for v in VOWELS]


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", required=True, help="Path to the locally obtained Piper ONNX model")
    parser.add_argument("--config", required=True, help="Path to its matching Piper JSON configuration")
    parser.add_argument("--piper", default="piper", help="Piper CLI executable")
    args = parser.parse_args()
    model, config = Path(args.model), Path(args.config)
    if not model.is_file() or not config.is_file():
        parser.error("Model/config file not found. No model is downloaded by this script.")
    if not shutil.which(args.piper):
        parser.error("Piper CLI is missing. Install and review piper-tts/eSpeak NG separately.")

    jobs = []
    for vowel in VOWELS:
        jobs.append((ROOT / f"assets/audio/abc-learning/vowels/vowel-{vowel}.wav", vowel.upper()))
    for entry, name in zip(ALPHABET, LETTER_NAMES):
        letter = entry["letter"].lower()
        jobs.append((ROOT / f"assets/audio/abc-learning/alphabet/letter-{letter}.wav", name))
    for syllable in SYLLABLES:
        jobs.append((ROOT / f"assets/audio/abc-learning/syllables/{syllable}.wav", syllable))
    for entry in ALPHABET:
        slug = entry["letter"].lower()
        jobs.append((ROOT / f"assets/audio/abc-learning/words/word-{slug}.wav", entry["word"]))

    for output, text in jobs:
        output.parent.mkdir(parents=True, exist_ok=True)
        result = subprocess.run(
            [args.piper, "--model", str(model), "--config", str(config), "--output_file", str(output)],
            input=text,
            text=True,
            capture_output=True,
        )
        if result.returncode:
            print(f"ERROR {text!r}: {result.stderr.strip()}", file=sys.stderr)
            return result.returncode
        print(f"WROTE {output.relative_to(ROOT)} <= {text!r}")
    audio_root = ROOT / "assets/audio/abc-learning"
    manifest = {
        "voiceFiles": sorted(output.relative_to(audio_root).as_posix() for output, _ in jobs),
        "phonemeFiles": [],
    }
    (ROOT / "games/abc-learning/data/voice-manifest.json").write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    print("Updated games/abc-learning/data/voice-manifest.json")
    print("\nGenerated WAVs are unreviewed. Listen to each vowel/name/word and correct any Indonesian pronunciation before shipping.")
    print("No isolated consonant phoneme samples were generated; do not substitute letter names for phonemes.")
    print("Optional MP3 conversion: use a licensed local ffmpeg/lame encoder after review; the source WAVs remain canonical.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
