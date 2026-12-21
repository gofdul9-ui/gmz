export const GAME_CONFIG = {
  title: "Phoebicubi Alphabet Adventure",
  progressKey: "phoebicubi-alphabet-progress-v1",
  audioManifest: new URL("./data/audio-manifest.json", import.meta.url),
  alphabetData: new URL("./data/alphabet.json", import.meta.url),
  mascotAsset: new URL(
    "../../assets/mascot/phoebicubi-placeholder.svg",
    import.meta.url,
  ),
  initialMusic: "home",
  audio: { music: 0.24, sfx: 0.42, voice: 0.8, animals: 0.48 },
};
