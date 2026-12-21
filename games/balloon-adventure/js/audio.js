const EFFECT_FILES = {
  appear: "balloon-appear.wav",
  whoosh: "balloon-whoosh.wav",
  wind: "soft-wind.wav",
  boing: "balloon-boing.wav",
  pop: "balloon-pop.wav",
  sparkle: "star-sparkle.wav",
  heart: "heart-chime.wav",
  rainbow: "rainbow-shimmer.wav",
  bubble: "bubble-touch.wav",
  bounce: "balloon-bounce.wav",
};

const MUSIC_URL = new URL(
  "../../../assets/audio/background/balloon-background.mp3",
  import.meta.url,
).href;
const LOCAL_PHOEBE_URL = new URL(
  "../../../assets/audio/phoebe/phoebechubby.mp3",
  import.meta.url,
).href;
const REMOTE_PHOEBE_URL =
  "https://www.myinstants.com/media/sounds/phoebechubby.mp3";

export class BalloonAudio {
  constructor() {
    this.unlocked = false;
    this.musicVolume = 0.3;
    this.sfxVolume = 0.7;
    this.muted = false;
    this.voiceVolume = 0.68;
    this.voiceCooldown = 0;
    this.voiceUnavailable = false;
    this.voiceRequested = false;
    this.remoteSelected = true;
    this.voiceFallbackPending = false;
    this.voicePlaying = false;
    this.activeEffects = [];

    this.music = new Audio(MUSIC_URL);
    this.music.loop = true;
    this.music.preload = "auto";
    this.music.volume = this.musicVolume;
    this.music.load();

    this.effects = new Map();
    for (const [name, file] of Object.entries(EFFECT_FILES)) {
      const sound = new Audio(
        new URL(`../../../assets/audio/effects/${file}`, import.meta.url).href,
      );
      sound.preload = "auto";
      sound.volume = this.sfxVolume;
      sound.load();
      this.effects.set(name, sound);
    }

    this.voice = new Audio();
    this.voice.preload = "none";
    this.voice.volume = this.voiceVolume;
    this.voice.src = REMOTE_PHOEBE_URL;
    fetch(LOCAL_PHOEBE_URL, { method: "HEAD", cache: "no-store" })
      .then((response) => {
        if (response.ok && !this.voiceRequested) {
          this.remoteSelected = false;
          this.voice.src = LOCAL_PHOEBE_URL;
          this.voice.load();
        }
      })
      .catch(() => {});
    this.voice.addEventListener("ended", () => {
      this.voicePlaying = false;
      this.#duckMusic(false);
    });
    this.voice.addEventListener("error", () => {
      this.voicePlaying = false;
      this.#duckMusic(false);
      if (!this.remoteSelected) {
        this.remoteSelected = true;
        this.voiceFallbackPending = true;
        this.voiceUnavailable = false;
        this.voice.src = REMOTE_PHOEBE_URL;
        this.voice.load();
        return;
      }
      this.voiceUnavailable = true;
      console.info(
        "Phoebe audio unavailable; Balloon Adventure continues silently.",
      );
    });
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    if (!this.muted)
      this.music
        .play()
        .catch(() => console.info("Balloon music unavailable; game continues."));
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.music.pause();
      for (const effect of this.activeEffects) effect.pause();
      this.activeEffects = [];
      this.voice.pause();
      this.voicePlaying = false;
    } else if (this.unlocked) {
      this.music
        .play()
        .catch(() => console.info("Balloon music unavailable; game continues."));
    }
    return this.muted;
  }

  async playSfx(name) {
    if (!this.unlocked || this.muted) return false;
    const sound = this.effects.get(name);
    if (!sound) return false;
    this.activeEffects = this.activeEffects.filter(
      (active) => active !== sound && !active.paused,
    );
    sound.pause();
    try {
      sound.currentTime = 0;
    } catch {
      /* Audio metadata may still be loading. */
    }
    if (this.activeEffects.length >= 2) {
      this.activeEffects.shift().pause();
      this.activeEffects = this.activeEffects.filter(
        (active) => !active.paused,
      );
    }
    sound.volume = this.sfxVolume;
    sound.onended = () => {
      this.activeEffects = this.activeEffects.filter(
        (active) => active !== sound,
      );
    };
    this.activeEffects.push(sound);
    try {
      await sound.play();
      return true;
    } catch {
      this.activeEffects = this.activeEffects.filter(
        (active) => active !== sound,
      );
      return false;
    }
  }

  async playPhoebe({ force = false } = {}) {
    if (
      !this.unlocked ||
      this.muted ||
      this.voiceUnavailable ||
      !this.voice.paused
    )
      return false;
    const now = performance.now();
    if (!force && now < this.voiceCooldown) return false;
    this.voiceCooldown = now + 5000;
    this.voiceRequested = true;
    this.voice.volume = this.voiceVolume;
    this.#duckMusic(true);
    try {
      await this.voice.play();
      this.voicePlaying = true;
      return true;
    } catch {
      if (!this.remoteSelected || this.voiceFallbackPending) {
        this.remoteSelected = true;
        this.voiceFallbackPending = false;
        this.voice.src = REMOTE_PHOEBE_URL;
        this.voice.load();
        try {
          await this.voice.play();
          this.voicePlaying = true;
          return true;
        } catch {
          /* Remote playback is a best-effort fallback. */
        }
      }
      this.voiceUnavailable = true;
      this.voicePlaying = false;
      this.#duckMusic(false);
      return false;
    }
  }

  #duckMusic(ducked) {
    if (!this.music.paused)
      this.music.volume = ducked ? this.musicVolume * 0.35 : this.musicVolume;
  }
}
