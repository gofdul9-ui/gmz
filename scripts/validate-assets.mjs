import { readFile, access } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = fileURLToPath(new URL("../", import.meta.url));
const manifestPath = path.join(
  root,
  "games/alphabet-adventure/data/audio-manifest.json",
);
const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
const requiredAnimals = [
  "cow",
  "cat",
  "elephant",
  "tiger",
  "sheep",
  "chicken",
  "duck",
  "bee",
  "snake",
  "zebra",
  "gecko",
  "horse",
  "lion",
  "bird",
  "frog",
  "dog",
  "goat",
  "monkey",
];
let found = 0;
let missing = 0;
const errors = [];

for (const [category, entries] of Object.entries(manifest)) {
  for (const [name, assetPath] of Object.entries(entries ?? {})) {
    if (/^https?:/i.test(assetPath)) {
      errors.push(
        `External runtime URL is not allowed: ${category}.${name} -> ${assetPath}`,
      );
      continue;
    }
    const target = path.resolve(path.dirname(manifestPath), assetPath);
    try {
      await access(target);
      found += 1;
      const data = await readFile(target);
      if (
        target.endsWith(".wav") &&
        (data.toString("ascii", 0, 4) !== "RIFF" ||
          data.toString("ascii", 8, 12) !== "WAVE")
      ) {
        errors.push(`Invalid WAV header: ${path.relative(root, target)}`);
      }
      console.log(
        `OK      ${category}.${name}: ${path.relative(root, target)}`,
      );
    } catch {
      missing += 1;
      console.log(
        `MISSING ${category}.${name}: ${path.relative(root, target)}`,
      );
    }
  }
}
const feedingEffects = [
  "water-splash.wav",
  "soft-pop.wav",
  "food-plop.wav",
  "fish-munch.wav",
  "underwater-bubbles.wav",
  "happy-bubbles.wav",
  "water-ripple.wav",
  "bubble-pop.wav",
];
for (const name of feedingEffects) {
  const relative = `assets/audio/effects/${name}`;
  const target = path.join(root, relative);
  try {
    const data = await readFile(target);
    if (
      data.toString("ascii", 0, 4) !== "RIFF" ||
      data.toString("ascii", 8, 12) !== "WAVE"
    ) {
      errors.push(`Invalid WAV header: ${relative}`);
    } else {
      found += 1;
      console.log(`OK      feeding-time SFX: ${relative}`);
    }
  } catch {
    missing += 1;
    console.log(`MISSING feeding-time SFX: ${relative}`);
  }
}
const balloonEffects = [
  "balloon-appear.wav",
  "balloon-whoosh.wav",
  "soft-wind.wav",
  "balloon-boing.wav",
  "balloon-pop.wav",
  "star-sparkle.wav",
  "heart-chime.wav",
  "rainbow-shimmer.wav",
  "bubble-touch.wav",
  "balloon-bounce.wav",
];
for (const name of balloonEffects) {
  const relative = `assets/audio/effects/${name}`;
  const target = path.join(root, relative);
  try {
    const data = await readFile(target);
    if (
      data.toString("ascii", 0, 4) !== "RIFF" ||
      data.toString("ascii", 8, 12) !== "WAVE"
    ) {
      errors.push(`Invalid WAV header: ${relative}`);
    } else {
      found += 1;
      console.log(`OK      balloon-adventure SFX: ${relative}`);
    }
  } catch {
    missing += 1;
    console.log(`MISSING balloon-adventure SFX: ${relative}`);
  }
}
const balloonMusic = path.join(
  root,
  "assets/audio/background/balloon-background.mp3",
);
try {
  const data = await readFile(balloonMusic);
  if (data[0] !== 0xff || (data[1] & 0xe0) !== 0xe0)
    errors.push(
      "Invalid MP3 frame header: assets/audio/background/balloon-background.mp3",
    );
  else {
    found += 1;
    console.log(
      "OK      balloon-adventure music: assets/audio/background/balloon-background.mp3",
    );
  }
} catch {
  missing += 1;
  console.log(
    "MISSING balloon-adventure music: assets/audio/background/balloon-background.mp3",
  );
}
const abcMp3Files = [
  "background/abc-background.mp3",
  "background/vowel-background.mp3",
  "effects/letter-pop.mp3",
  "effects/letter-appear.mp3",
  "effects/letter-bounce.mp3",
  "effects/magic-sparkle.mp3",
  "effects/soft-chime.mp3",
  "effects/button-tap.mp3",
  "effects/vowel-glow.mp3",
  "effects/syllable-merge.mp3",
];
const abcWavSources = [
  "background/abc-background.wav",
  "background/vowel-background.wav",
  "effects/letter-pop.wav",
  "effects/letter-appear.wav",
  "effects/letter-bounce.wav",
  "effects/magic-sparkle.wav",
  "effects/soft-chime.wav",
  "effects/button-tap.wav",
  "effects/vowel-glow.wav",
  "effects/syllable-merge.wav",
];
for (const relativeAsset of [...abcMp3Files, ...abcWavSources]) {
  const relative = `assets/audio/abc-learning/${relativeAsset}`;
  const target = path.join(root, relative);
  try {
    const data = await readFile(target);
    const valid = relative.endsWith(".wav")
      ? data.toString("ascii", 0, 4) === "RIFF" &&
        data.toString("ascii", 8, 12) === "WAVE"
      : data[0] === 0xff && (data[1] & 0xe0) === 0xe0;
    if (!valid) errors.push(`Invalid audio header: ${relative}`);
    else {
      found += 1;
      console.log(`OK      abc-learning music/SFX: ${relative}`);
    }
  } catch {
    missing += 1;
    console.log(`MISSING abc-learning music/SFX: ${relative}`);
  }
}
const localEducationalVoices = [
  ...["a", "i", "u", "e", "o"].map((name) => `vowels/vowel-${name}.wav`),
  ..."abcdefghijklmnopqrstuvwxyz"
    .split("")
    .map((name) => `alphabet/letter-${name}.wav`),
  ..."bmpks"
    .split("")
    .flatMap((consonant) =>
      [..."aiueo"].map((vowel) => `syllables/${consonant}${vowel}.wav`),
    ),
  ..."abcdefghijklmnopqrstuvwxyz"
    .split("")
    .map((name) => `words/word-${name}.wav`),
];
let educationalVoiceCount = 0;
for (const relativeAsset of localEducationalVoices) {
  try {
    const data = await readFile(
      path.join(root, "assets/audio/abc-learning", relativeAsset),
    );
    if (
      data.toString("ascii", 0, 4) === "RIFF" &&
      data.toString("ascii", 8, 12) === "WAVE"
    )
      educationalVoiceCount += 1;
    else errors.push(`Invalid educational voice WAV: ${relativeAsset}`);
  } catch {
    /* TTS bank is optional until locally generated and reviewed. */
  }
}
console.log(
  `ABC educational WAV voice clips available: ${educationalVoiceCount}/${localEducationalVoices.length}`,
);
console.log(
  "Isolated consonant phoneme clips available: 0/4 (not synthesized to avoid adding vowels)",
);
const localPhoebeVoice = path.join(
  root,
  "assets/audio/phoebe/phoebechubby.mp3",
);
try {
  await access(localPhoebeVoice);
  found += 1;
  console.log(
    "OK      local Phoebe voice: assets/audio/phoebe/phoebechubby.mp3",
  );
} catch {
  console.log("MISSING local Phoebe voice: online MP3 fallback is configured");
}
const registeredAnimals = new Set(Object.keys(manifest.animals ?? {}));
const missingAnimals = requiredAnimals.filter(
  (animal) => !registeredAnimals.has(animal),
);
const expressionNames = [
  "01_marah",
  "02_sedih",
  "03_terharu",
  "04_senang",
  "05_terkejut",
  "06_malu",
  "07_bingung",
  "08_ngantuk",
  "09_usil",
  "10_jatuh_cinta",
  "11_tertawa",
  "12_pusing",
];
for (const name of expressionNames) {
  for (const [folder, extension, kind] of [
    ["", "png", "PNG"],
    ["optimized/", "webp", "WebP"],
  ]) {
    const relative = `assets/mascot/expressions/${folder}${name}.${extension}`;
    const target = path.join(root, relative);
    try {
      const data = await readFile(target);
      const valid =
        kind === "PNG"
          ? data.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))
          : data.toString("ascii", 0, 4) === "RIFF" &&
            data.toString("ascii", 8, 12) === "WEBP";
      if (!valid) errors.push(`Invalid ${kind} image: ${relative}`);
      else found += 1;
    } catch {
      missing += 1;
      console.log(`MISSING ${relative}`);
    }
  }
}
const mascot = path.join(root, "assets/mascot/phoebicubi-placeholder.svg");
try {
  await access(mascot);
  found += 1;
  console.log(
    "OK      mascot illustration: assets/mascot/phoebicubi-placeholder.svg",
  );
} catch {
  errors.push(
    "Mascot illustration missing: assets/mascot/phoebicubi-placeholder.svg",
  );
}
console.log(`\nAvailable local assets checked: ${found}`);
console.log(`Missing files referenced in manifest: ${missing}`);
console.log(
  `Animal recordings available: ${registeredAnimals.size}/${requiredAnimals.length}`,
);
if (missingAnimals.length)
  console.log(
    `Missing animal recordings (intentionally not registered): ${missingAnimals.join(", ")}`,
  );
if (errors.length) {
  for (const error of errors) console.error(`ERROR   ${error}`);
  process.exitCode = 1;
}
if (
  process.argv.includes("--strict") &&
  (missing > 0 || missingAnimals.length > 0)
)
  process.exitCode = 1;
