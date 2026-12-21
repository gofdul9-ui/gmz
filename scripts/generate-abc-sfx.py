#!/usr/bin/env python3
"""Make eight short, nonverbal and gentle ABC game effects as WAV sources."""
import math
import random
import struct
import wave
from pathlib import Path

RATE = 22050
OUT = Path(__file__).resolve().parents[1] / "assets/audio/abc-learning/effects"
SOUNDS = {
    "letter-pop": (0.20, [620, 450], 0.095),
    "letter-appear": (0.38, [440, 660, 880], 0.075),
    "letter-bounce": (0.29, [520, 390, 520], 0.07),
    "magic-sparkle": (0.52, [880, 1174, 1568, 1320], 0.048),
    "soft-chime": (0.48, [660, 880, 990], 0.055),
    "button-tap": (0.12, [540], 0.055),
    "vowel-glow": (0.64, [392, 523, 659, 784], 0.045),
    "syllable-merge": (0.46, [392, 494, 587, 784], 0.07),
}


def render(name, duration, notes, gain):
    count = round(duration * RATE)
    out = []
    random.seed(name)
    for i in range(count):
        t = i / RATE
        value = 0.0
        for index, freq in enumerate(notes):
            start = index * (duration * 0.34)
            local = t - start
            if local < 0 or local > duration * 0.56:
                continue
            attack = min(1.0, local / 0.012)
            decay = math.exp(-local * (4.5 + index * 0.35))
            value += gain * attack * decay * math.sin(2 * math.pi * freq * local)
            value += gain * 0.13 * attack * decay * math.sin(2 * math.pi * freq * 2.01 * local)
        # A barely audible, soft noise edge avoids harsh digital clicks.
        noise = (random.random() - 0.5) * gain * 0.025 * math.exp(-t * 28)
        edge = min(1.0, t / 0.008, (duration - t) / 0.025)
        out.append(max(-1, min(1, (value + noise) * max(0.0, edge))))
    with wave.open(str(OUT / f"{name}.wav"), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(RATE)
        wav.writeframes(b"".join(struct.pack("<h", round(v * 32767)) for v in out))
    print(f"Wrote {name}.wav ({duration:.2f}s)")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for sound_name, (duration, notes, gain) in SOUNDS.items():
        render(sound_name, duration, notes, gain)
