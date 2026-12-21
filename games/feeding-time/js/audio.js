const EFFECTS = {
  splash: "water-splash.wav",
  pop: "soft-pop.wav",
  plop: "food-plop.wav",
  munch: "fish-munch.wav",
  bubbles: "underwater-bubbles.wav",
  happy: "happy-bubbles.wav",
  ripple: "water-ripple.wav",
  bubblePop: "bubble-pop.wav",
};

const POND_MUSIC = new URL(
  "../../../assets/audio/background-music/learning.wav",
  import.meta.url,
).href;
const PHOEBE_LOCAL = new URL(
  "../../../assets/audio/phoebe/phoebechubby.mp3",
  import.meta.url,
).href;
const PHOEBE_REMOTE =
  "https://www.myinstants.com/media/sounds/phoebechubby.mp3";

export class GameAudio {
  constructor() {
    this.unlocked = false;
    this.musicVolume = 0.3;
    this.sfxVolume = 0.72;
    this.muted = false;
    this.voiceVolume = 0.68;
    this.voiceCooldown = 0;
    this.pendingVoice = false;
    this.activeSfx = [];
    this.voicePlaying = false;
    this.remotePhoebeSelected = true;
    this.remotePhoebeUnavailable = false;
    this.phoebeStarted = false;
    this.music = new Audio(POND_MUSIC);
    this.music.loop = true;
    this.music.preload = "auto";
    this.music.volume = this.musicVolume;
    this.music.load();

    this.effects = new Map();
    for (const [name, file] of Object.entries(EFFECTS)) {
      const audio = new Audio(
        new URL(`../../../assets/audio/effects/${file}`, import.meta.url).href,
      );
      audio.preload = "auto";
      audio.volume = this.sfxVolume;
      audio.addEventListener("error", () =>
        console.info(`Local effect unavailable: ${name}`),
      );
      audio.load();
      this.effects.set(name, audio);
    }

    this.phoebe = new Audio();
    this.phoebe.preload = "none";
    this.phoebe.volume = this.voiceVolume;
    this.phoebe.src = PHOEBE_REMOTE;
    fetch(PHOEBE_LOCAL, { method: "HEAD", cache: "no-store" })
      .then((response) => {
        if (response.ok && !this.phoebeStarted) {
          this.remotePhoebeSelected = false;
          this.phoebe.src = PHOEBE_LOCAL;
          this.phoebe.load();
        }
      })
      .catch(() => {});
    this.phoebe.addEventListener("ended", () => {
      this.voicePlaying = false;
      this.#duckMusic(false);
      if (this.pendingVoice) {
        this.pendingVoice = false;
        window.setTimeout(() => this.playPhoebe({ force: true }), 320);
      }
    });
    this.phoebe.addEventListener("error", () => {
      if (!this.remotePhoebeSelected) return;
      this.remotePhoebeUnavailable = true;
      this.voicePlaying = false;
      this.pendingVoice = false;
      this.#duckMusic(false);
      console.info(
        "Phoebe voice audio is unavailable; game continues silently.",
      );
    });
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    this.playMusic();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) {
      this.music.pause();
      for (const sound of this.activeSfx) sound.pause();
      this.activeSfx = [];
      this.phoebe.pause();
      this.voicePlaying = false;
      this.pendingVoice = false;
    } else if (this.unlocked) {
      this.playMusic();
    }
    return this.muted;
  }

  async playMusic() {
    if (!this.unlocked || this.muted) return false;
    this.music.volume = this.voicePlaying
      ? this.musicVolume * 0.32
      : this.musicVolume;
    try {
      await this.music.play();
      return true;
    } catch {
      console.info(
        "Background music could not start; game continues silently.",
      );
      return false;
    }
  }

  stopMusic() {
    this.music.pause();
    this.music.currentTime = 0;
  }

  async playSfx(name) {
    if (!this.unlocked || this.muted) return false;
    const sound = this.effects.get(name);
    if (!sound) return false;
    this.activeSfx = this.activeSfx.filter(
      (playing) => !playing.paused && playing !== sound,
    );
    sound.pause();
    try {
      sound.currentTime = 0;
    } catch {
      /* Metadata may still be loading. */
    }
    if (this.activeSfx.length >= 2) {
      this.activeSfx.shift().pause();
      this.activeSfx = this.activeSfx.filter((playing) => !playing.paused);
    }
    sound.volume = this.sfxVolume;
    this.activeSfx.push(sound);
    sound.onended = () => {
      this.activeSfx = this.activeSfx.filter((playing) => playing !== sound);
    };
    try {
      await sound.play();
      return true;
    } catch {
      this.activeSfx = this.activeSfx.filter((playing) => playing !== sound);
      return false;
    }
  }

  async playPhoebe({ force = false, queue = false } = {}) {
    if (!this.unlocked || this.muted || this.remotePhoebeUnavailable) return false;
    const now = performance.now();
    if (!this.phoebe.paused) {
      if (queue) this.pendingVoice = true;
      return false;
    }
    if (!force && now < this.voiceCooldown) {
      if (queue) this.pendingVoice = true;
      return false;
    }
    this.voiceCooldown = now + 3600;
    this.phoebeStarted = true;
    this.phoebe.pause();
    try {
      this.phoebe.currentTime = 0;
    } catch {
      /* Remote metadata has not loaded yet. */
    }
    this.phoebe.volume = this.voiceVolume;
    this.voicePlaying = true;
    this.#duckMusic(true);
    try {
      await this.phoebe.play();
      return true;
    } catch {
      if (!this.remotePhoebeSelected) {
        this.remotePhoebeSelected = true;
        this.phoebe.src = PHOEBE_REMOTE;
        this.phoebe.load();
        this.phoebe.volume = this.voiceVolume;
        try {
          await this.phoebe.play();
          return true;
        } catch {
          /* Remote audio is best-effort; the game remains usable. */
        }
      }
      this.voicePlaying = false;
      this.pendingVoice = false;
      if (this.remotePhoebeSelected) this.remotePhoebeUnavailable = true;
      this.#duckMusic(false);
      return false;
    }
  }

  #duckMusic(ducked) {
    if (!this.music.paused)
      this.music.volume = ducked ? this.musicVolume * 0.32 : this.musicVolume;
  }
}
