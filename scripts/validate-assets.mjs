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
const registeredAnimals = new Set(Object.keys(manifest.animals ?? {}));
const missingAnimals = requiredAnimals.filter(
  (animal) => !registeredAnimals.has(animal),
);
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
