import { readFile, access } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const required = [
  "index.html",
  "css/selector.css",
  "css/game-nav.css",
  "js/game-navigation.js",
  "games/balloon-adventure/index.html",
  "games/balloon-adventure/css/style.css",
  "games/balloon-adventure/js/game.js",
  "games/balloon-adventure/js/balloon.js",
  "games/balloon-adventure/js/phoebe.js",
  "games/balloon-adventure/js/scene.js",
  "games/balloon-adventure/js/interaction.js",
  "games/balloon-adventure/js/physics.js",
  "games/balloon-adventure/js/audio.js",
  "games/feeding-time/index.html",
  "games/feeding-time/css/style.css",
  "games/feeding-time/js/game.js",
  "games/feeding-time/js/fish.js",
  "games/feeding-time/js/phoebe.js",
  "games/feeding-time/js/scene.js",
  "games/feeding-time/js/interaction.js",
  "games/feeding-time/js/audio.js",
  "assets/audio/background/balloon-background.mp3",
  "assets/audio/background/balloon-background.wav",
  "assets/audio/background-music/learning.wav",
  ...[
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
    "water-splash.wav",
    "soft-pop.wav",
    "food-plop.wav",
    "fish-munch.wav",
    "underwater-bubbles.wav",
    "happy-bubbles.wav",
    "water-ripple.wav",
    "bubble-pop.wav",
  ].map((name) => `assets/audio/effects/${name}`),
  ...[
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
  ].map((name) => `assets/mascot/expressions/optimized/${name}.webp`),
];

const errors = [];
for (const relative of required) {
  const filePath = path.join(root, relative);
  try {
    await access(filePath);
    if (relative.endsWith(".wav")) {
      const data = await readFile(filePath);
      if (
        data.toString("ascii", 0, 4) !== "RIFF" ||
        data.toString("ascii", 8, 12) !== "WAVE"
      ) errors.push(`Invalid WAV header: ${relative}`);
    } else if (relative.endsWith(".mp3")) {
      const data = await readFile(filePath);
      if (data[0] !== 0xff || (data[1] & 0xe0) !== 0xe0)
        errors.push(`Invalid MP3 frame header: ${relative}`);
    }
  } catch {
    errors.push(`Missing required file: ${relative}`);
  }
}

for (const removed of ["games/abc-learning", "games/alphabet-adventure"]) {
  try {
    await access(path.join(root, removed));
    errors.push(`Removed game still exists: ${removed}`);
  } catch {
    // Expected: these games were removed from the focused site.
  }
}

const home = await readFile(path.join(root, "index.html"), "utf8");
for (const route of [
  "./games/balloon-adventure/index.html",
  "./games/feeding-time/index.html",
]) {
  if (!home.includes(route)) errors.push(`Home page is missing route: ${route}`);
}
for (const route of ["abc-learning", "alphabet-adventure"]) {
  if (home.includes(route)) errors.push(`Home page still links removed game: ${route}`);
}

if (errors.length) {
  for (const error of errors) console.error(`ERROR   ${error}`);
  process.exitCode = 1;
} else {
  console.log(`OK      ${required.length} required game, navigation, and asset files`);
  console.log("OK      home page links only the two retained games");
  console.log("OK      removed game directories are absent");
}
