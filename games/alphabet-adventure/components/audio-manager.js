const CHANNELS = ["music", "sfx", "voice", "animals"];
const PRIORITY = { voice: 4, animals: 3, sfx: 2, music: 1 };

/** Local-only audio playback with graceful missing-asset handling and ducking. */
export class AudioManager extends EventTarget {
  constructor(manifestUrl, initialVolumes = {}) {
    super();
    this.manifestUrl = manifestUrl;
    this.manifest = null;
    this.files = new Map();
    this.volumes = {
      music: 0.24,
      sfx: 0.42,
      voice: 0.8,
      animals: 0.48,
      ...initialVolumes,
    };
    this.muted = false;
    this.unlocked = false;
    this.music = null;
    this.musicKey = null;
    this.active = new Map();
    this.preloadPromise = null;
  }

  async preloadAudio() {
    if (this.preloadPromise) return this.preloadPromise;
    this.preloadPromise = (async () => {
      try {
        const response = await fetch(this.manifestUrl);
        if (!response.ok)
          throw new Error(`Manifest request failed (${response.status})`);
        this.manifest = await response.json();
        for (const [group, entries] of Object.entries(this.manifest)) {
          if (!entries || typeof entries !== "object") continue;
          for (const [key, path] of Object.entries(entries)) {
            if (typeof path !== "string") continue;
            const url = new URL(path, this.manifestUrl).href;
            const audio = new Audio();
            audio.preload = group === "backgroundMusic" ? "auto" : "metadata";
            audio.src = url;
            const extension = new URL(url).pathname
              .split(".")
              .pop()
              .toLowerCase();
            const mime = {
              wav: "audio/wav",
              mp3: "audio/mpeg",
              ogg: "audio/ogg",
              opus: "audio/ogg",
            }[extension];
            const supported = Boolean(mime && audio.canPlayType(mime));
            if (!supported)
              this.#emit("unsupported", { key, url, group, extension });
            audio.addEventListener("loadstart", () =>
              this.#emit("loading", { key, url, group }),
            );
            audio.addEventListener("canplaythrough", () =>
              this.#emit("assetready", { key, url, group }),
            );
            audio.addEventListener("error", () =>
              this.#emit("asseterror", {
                key,
                url,
                group,
                code: audio.error?.code,
              }),
            );
            this.files.set(`${group}.${key}`, { audio, url, group, key });
            audio.load();
          }
        }
        this.#emit("ready", { count: this.files.size });
        return { count: this.files.size, ok: true };
      } catch (error) {
        this.#emit("error", { error });
        this.preloadPromise = null;
        return { count: 0, ok: false, error };
      }
    })();
    return this.preloadPromise;
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    for (const { audio } of this.files.values()) {
      audio.load();
    }
    this.#emit("unlocked");
  }

  async playMusic(key = "home", { loop = true } = {}) {
    const entry = this.files.get(`backgroundMusic.${key}`);
    if (!entry || this.muted) return false;
    if (this.musicKey === key && !this.music?.paused) return true;
    this.stopMusic();
    this.music = entry.audio;
    this.musicKey = key;
    this.music.loop = loop;
    this.music.currentTime = 0;
    this.#applyVolume(this.music, "music");
    try {
      await this.music.play();
      return true;
    } catch {
      this.#emit("blocked", { key });
      return false;
    }
  }

  stopMusic() {
    if (!this.music) return;
    this.music.pause();
    this.music.currentTime = 0;
    this.music = null;
    this.musicKey = null;
  }

  async playSFX(key) {
    return this.#play("soundEffects", key, "sfx");
  }
  async playVoice(key) {
    return this.#play("voiceOver", key, "voice");
  }

  async playAnimalSound(animal) {
    const entry = this.files.get(`animals.${animal}`);
    if (!entry) {
      this.#emit("missing", { type: "animal", key: animal });
      return false;
    }
    return this.#play("animals", animal, "animals");
  }

  async #play(group, key, channel) {
    const entry = this.files.get(`${group}.${key}`);
    if (!entry || this.muted) {
      if (!entry) this.#emit("missing", { type: group, key });
      return false;
    }
    const priority = PRIORITY[channel];
    for (const [otherChannel, active] of this.active) {
      if (PRIORITY[otherChannel] > priority) return false;
      active.pause();
      this.active.delete(otherChannel);
    }
    const audio = entry.audio;
    audio.pause();
    audio.currentTime = 0;
    this.#applyVolume(audio, channel);
    this.active.set(channel, audio);
    audio.onended = () => {
      if (this.active.get(channel) === audio) this.active.delete(channel);
      this.#updateDuck();
    };
    this.#updateDuck();
    try {
      await audio.play();
      return true;
    } catch {
      if (this.active.get(channel) === audio) this.active.delete(channel);
      this.#updateDuck();
      this.#emit("blocked", { key });
      return false;
    }
  }

  setMusicVolume(value) {
    this.#setVolume("music", value);
  }
  setSFXVolume(value) {
    this.#setVolume("sfx", value);
  }
  setVoiceVolume(value) {
    this.#setVolume("voice", value);
  }
  setAnimalVolume(value) {
    this.#setVolume("animals", value);
  }

  #setVolume(channel, value) {
    this.volumes[channel] = Math.max(0, Math.min(1, Number(value) || 0));
    if (channel === "music" && this.music)
      this.#applyVolume(this.music, "music");
    if (this.active.has(channel))
      this.#applyVolume(this.active.get(channel), channel);
  }

  #applyVolume(audio, channel) {
    if (!audio) return;
    const ducked =
      channel === "music" &&
      (this.active.has("voice") || this.active.has("animals"));
    audio.volume = this.muted ? 0 : this.volumes[channel] * (ducked ? 0.22 : 1);
  }

  #updateDuck() {
    if (this.music) this.#applyVolume(this.music, "music");
  }

  muteAll() {
    this.muted = true;
    for (const channel of CHANNELS) {
      if (channel === "music") this.stopMusic();
      else if (this.active.has(channel)) this.active.get(channel).pause();
    }
    this.active.clear();
    this.#emit("mutechange", { muted: true });
  }

  unmuteAll() {
    this.muted = false;
    this.#emit("mutechange", { muted: false });
  }

  #emit(type, detail = {}) {
    this.dispatchEvent(new CustomEvent(type, { detail }));
  }
}
