export const GAME_CONFIG = {
  title: "Phoebicubi Alphabet Adventure",
  progressKey: "phoebicubi-alphabet-progress-v1",
  audioManifest: new URL("./data/audio-manifest.json", import.meta.url),
  alphabetData: new URL("./data/alphabet.json", import.meta.url),
  mascotExpressions: new URL(
    "../../assets/mascot/expressions/optimized/",
    import.meta.url,
  ),
  mascotFallback: new URL(
    "../../assets/mascot/phoebicubi-placeholder.svg",
    import.meta.url,
  ),
  mascotAudioPage: "https://www.myinstants.com/en/instant/phoebechubby-89792/",
  initialMusic: "home",
  audio: { music: 0.24, sfx: 0.42, voice: 0.8, animals: 0.48 },
};
