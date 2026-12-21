#!/usr/bin/env python3
"""Generate two original, gentle instrumental backing tracks (PCM WAV sources).

The melodies are newly composed for this project; no third-party recordings are sampled.
"""
import math
import struct
import wave
from pathlib import Path

RATE = 22050
OUT = Path(__file__).resolve().parents[1] / "assets/audio/abc-learning/background"

# C-major / pentatonic note frequencies. Each set is a new, simple composition.
TRACKS = {
    "abc-background": {
        "tempo": 92,
        "melody": [
            60, 64, 67, 72, 71, 67, 64, 60,
            62, 65, 69, 74, 72, 69, 65, 62,
            60, 64, 67, 72, 76, 72, 67, 64,
            59, 62, 67, 71, 69, 67, 62, 59,
            60, 64, 67, 72, 71, 67, 64, 60,
            62, 65, 69, 74, 77, 74, 69, 65,
            64, 67, 72, 76, 74, 72, 67, 64,
            60, 64, 67, 72, 67, 64, 60, 60,
        ],
        "chords": [[48, 55, 60], [50, 57, 62], [45, 52, 57], [41, 48, 53],
                   [48, 55, 60], [50, 57, 62], [43, 50, 55], [48, 55, 60]],
    },
    "vowel-background": {
        "tempo": 88,
        "melody": [
            60, 64, 67, 69, 72, 69, 67, 64,
            62, 65, 69, 72, 74, 72, 69, 65,
            64, 67, 72, 76, 74, 72, 67, 64,
            60, 64, 67, 72, 69, 67, 64, 60,
            60, 64, 67, 69, 72, 69, 67, 64,
            62, 65, 69, 74, 72, 69, 65, 62,
            64, 67, 72, 76, 79, 76, 72, 67,
            60, 64, 67, 72, 67, 64, 60, 60,
        ],
        "chords": [[48, 55, 60], [50, 57, 62], [45, 52, 57], [48, 55, 60],
                   [48, 55, 60], [50, 57, 62], [43, 50, 55], [48, 55, 60]],
    },
}


def hz(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def envelope(t, duration, attack=0.025, decay=0.18):
    return min(1.0, t / attack) * math.exp(-decay * max(0.0, t - attack)) * min(1.0, max(0.0, (duration - t) / 0.035))


def render(name, spec):
    beat = 60.0 / spec["tempo"]
    step = beat / 2
    duration = len(spec["melody"]) * step
    count = round(duration * RATE)
    samples = []
    for n in range(count):
        t = n / RATE
        beat_pos = t / beat
        bar = min(7, int(beat_pos // 4))
        within = t % (4 * beat)
        value = 0.0
        # Warm, quiet held triad under the melody.
        chord = spec["chords"][bar]
        for idx, midi in enumerate(chord):
            f = hz(midi - (12 if idx == 0 else 0))
            value += 0.030 * math.sin(2 * math.pi * f * t + idx * 0.21)
            value += 0.009 * math.sin(2 * math.pi * f * 2 * t + idx * 0.1)
        # Soft bass pulse on each bar, without a sharp transient.
        bass = hz(chord[0] - 12)
        pulse = 0.5 + 0.5 * math.cos(2 * math.pi * (beat_pos % 4) / 4)
        value += 0.026 * pulse * math.sin(2 * math.pi * bass * t)
        # Rounded pluck melody, each eighth note has an intentionally gentle decay.
        idx = min(len(spec["melody"]) - 1, int(t / step))
        note_start = idx * step
        local_t = t - note_start
        note = hz(spec["melody"][idx])
        pluck = envelope(local_t, step * 0.95, decay=2.2)
        value += pluck * (0.105 * math.sin(2 * math.pi * note * t) +
                          0.020 * math.sin(2 * math.pi * note * 2 * t) +
                          0.006 * math.sin(2 * math.pi * note * 3 * t))
        # A quiet bell overtone on selected phrase accents.
        if idx % 8 in (0, 4):
            value += 0.012 * math.exp(-5 * local_t) * math.sin(2 * math.pi * note * 2.01 * t)
        # Gentle end taper keeps looping unobtrusive.
        fade = min(1.0, t / 0.12, (duration - t) / 0.16)
        value *= max(0.0, fade)
        samples.append(max(-1.0, min(1.0, value)))
    OUT.mkdir(parents=True, exist_ok=True)
    with wave.open(str(OUT / f"{name}.wav"), "wb") as wav:
        wav.setnchannels(1)
        wav.setsampwidth(2)
        wav.setframerate(RATE)
        wav.writeframes(b"".join(struct.pack("<h", round(v * 32767)) for v in samples))
    print(f"Wrote {name}.wav ({duration:.2f}s, mono PCM {RATE} Hz)")


if __name__ == "__main__":
    for track_name, track in TRACKS.items():
        render(track_name, track)
