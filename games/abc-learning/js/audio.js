const AUDIO_ROOT = new URL(
  "../../../assets/audio/abc-learning/",
  import.meta.url,
);
const EFFECTS_ROOT = new URL(
  "../../../assets/audio/abc-learning/effects/",
  import.meta.url,
);
const PHOEBE_LOCAL = new URL(
  "../../../assets/audio/phoebe/phoebechubby.mp3",
  import.meta.url,
);
const PHOEBE_REMOTE =
  "https://www.myinstants.com/media/sounds/phoebechubby.mp3";

const EFFECT_FILES = {
  tap: "button-tap.mp3",
  pop: "letter-pop.mp3",
  sparkle: "magic-sparkle.mp3",
  success: "soft-chime.mp3",
  transition: "letter-appear.mp3",
  vowel: "vowel-glow.mp3",
  merge: "syllable-merge.mp3",
  bounce: "letter-bounce.mp3",
};

export class AudioManager {
  constructor({ onStatus = () => {} } = {}) {
    this.onStatus = onStatus;
    this.unlocked = false;
    this.teacherVolume = 0.8;
    this.musicVolume = 0.15;
    this.effectVolume = 0.35;
    this.phoebeVolume = 0.5;
    this.music = new Audio();
    this.music.loop = true;
    this.music.preload = "auto";
    this.music.volume = this.musicVolume;
    this.teacherAudio = new Audio();
    this.teacherAudio.preload = "auto";
    this.teacherAudio.volume = this.teacherVolume;
    this.phoebeAudio = new Audio();
    this.phoebeAudio.preload = "none";
    this.phoebeAudio.volume = this.phoebeVolume;
    this.phoebeRemote = true;
    this.phoebeAudio.src = PHOEBE_REMOTE;
    this.phoebeAudio.addEventListener("error", () => {
      if (!this.phoebeRemote) {
        this.phoebeRemote = true;
        this.phoebeAudio.src = PHOEBE_REMOTE;
        this.phoebeAudio.load();
      }
    });
    this.phoebeAudio.addEventListener("ended", () => this.#duckMusic(false));
    fetch(PHOEBE_LOCAL, { method: "HEAD", cache: "no-store" })
      .then((response) => {
        if (response.ok && this.phoebeAudio.paused) {
          this.phoebeRemote = false;
          this.phoebeAudio.src = PHOEBE_LOCAL.href;
          this.phoebeAudio.load();
        }
      })
      .catch(() => {});
    this.lastPhoebeAt = 0;
    this.effects = new Map();
    this.activeEffects = [];
    for (const [name, file] of Object.entries(EFFECT_FILES)) {
      const sound = new Audio(new URL(file, EFFECTS_ROOT).href);
      sound.preload = "auto";
      sound.volume = this.effectVolume;
      this.effects.set(name, sound);
    }
    this.voiceToken = 0;
    this.speechVoice = null;
    this.localVoiceFiles = new Set();
    this.voiceManifestReady = fetch(
      new URL("../data/voice-manifest.json", import.meta.url),
    )
      .then((response) =>
        response.ok ? response.json() : { voiceFiles: [], phonemeFiles: [] },
      )
      .then((manifest) => {
        for (const relative of [
          ...(manifest.voiceFiles || []),
          ...(manifest.phonemeFiles || []),
        ])
          this.localVoiceFiles.add(new URL(relative, AUDIO_ROOT).href);
      })
      .catch(() => {});
    this.voicesReady = new Promise((resolve) => {
      if (!("speechSynthesis" in window)) return resolve([]);
      const collect = () => {
        const voices = speechSynthesis.getVoices();
        if (voices.length) {
          this.speechVoice =
            voices.find((voice) => /^id([_-]|$)/i.test(voice.lang)) || null;
          resolve(voices);
          return true;
        }
        return false;
      };
      if (collect()) return;
      speechSynthesis.addEventListener?.("voiceschanged", collect, {
        once: true,
      });
      window.setTimeout(() => resolve(speechSynthesis.getVoices()), 1200);
    });
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    if (this.music.src) this.music.play().catch(() => {});
  }

  async playMusic(file, { loop = true } = {}) {
    if (!this.unlocked) return false;
    this.music.pause();
    this.music.src = new URL(`background/${file}`, AUDIO_ROOT).href;
    this.music.loop = loop;
    this.music.volume = this.musicVolume;
    try {
      await this.music.play();
      return true;
    } catch {
      this.onStatus("Musik lokal belum tersedia.");
      return false;
    }
  }

  async playEffect(name) {
    if (!this.unlocked) return false;
    const sound = this.effects.get(name);
    if (!sound) return false;
    this.activeEffects = this.activeEffects.filter(
      (active) => active !== sound && !active.paused,
    );
    sound.pause();
    sound.currentTime = 0;
    if (this.activeEffects.length >= 2) {
      this.activeEffects.shift().pause();
      this.activeEffects = this.activeEffects.filter(
        (active) => !active.paused,
      );
    }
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

  cancelTeacher() {
    this.voiceToken += 1;
    if ("speechSynthesis" in window) speechSynthesis.cancel();
    this.teacherAudio.pause();
    this.phoebeAudio.pause();
    try {
      this.teacherAudio.currentTime = 0;
    } catch {
      /* metadata may be pending */
    }
    try {
      this.phoebeAudio.currentTime = 0;
    } catch {
      /* metadata may be pending */
    }
  }

  async speakSequence(
    texts,
    { paths = [], rate = 0.9, pitch = 1, onLine = null } = {},
  ) {
    if (!this.unlocked || !texts?.length) return false;
    this.cancelTeacher();
    const token = this.voiceToken;
    this.#duckMusic(true);
    let completed = true;
    for (let index = 0; index < texts.length; index += 1) {
      if (token !== this.voiceToken) return false;
      const text = texts[index];
      onLine?.(text, index);
      const path = paths[index];
      if (
        path &&
        this.localVoiceFiles.has(path) &&
        (await this.#playLocalVoice(path, token))
      )
        continue;
      const spoken = await this.#speakBrowser(text, { token, rate, pitch });
      if (token !== this.voiceToken) return false;
      if (!spoken) {
        completed = false;
        this.onStatus(
          "Suara bahasa Indonesia tidak tersedia di perangkat ini.",
        );
        break;
      }
    }
    if (token === this.voiceToken) this.#duckMusic(false);
    return completed;
  }

  async speakLetter(name, letter, word) {
    const slug = letter.toLowerCase();
    return this.speakSequence([name, "untuk", word], {
      paths: [
        new URL(`alphabet/letter-${slug}.wav`, AUDIO_ROOT).href,
        null,
        new URL(`words/word-${slug}.wav`, AUDIO_ROOT).href,
      ],
    });
  }

  async speakVowel(letter) {
    return this.speakSequence([letter.toLowerCase()], {
      paths: [
        new URL(`vowels/vowel-${letter.toLowerCase()}.wav`, AUDIO_ROOT).href,
      ],
      rate: 0.78,
    });
  }

  async speakWordPhrase(letter, word) {
    return this.speakSequence([letter.toLowerCase(), "untuk", word], {
      paths: [
        new URL(`vowels/vowel-${letter.toLowerCase()}.wav`, AUDIO_ROOT).href,
        null,
        new URL(`words/word-${letter.toLowerCase()}.wav`, AUDIO_ROOT).href,
      ],
      rate: 0.86,
    });
  }

  async speakSyllable(syllable, word) {
    const slug = syllable.toLowerCase();
    const texts = word
      ? [syllable.toLowerCase(), word]
      : [syllable.toLowerCase()];
    const paths = [new URL(`syllables/${slug}.wav`, AUDIO_ROOT).href];
    if (word) paths.push(new URL(`words/word-${slug}.wav`, AUDIO_ROOT).href);
    return this.speakSequence(texts, { paths, rate: 0.86 });
  }

  async speakPhonemeName(name, phonemeFile) {
    const namePlayed = await this.speakSequence([name]);
    if (!phonemeFile) return namePlayed;
    const token = this.voiceToken;
    const path = new URL(`phonemes/${phonemeFile}`, AUDIO_ROOT).href;
    const played = await this.#playLocalVoice(path, token);
    if (!played)
      this.onStatus(
        `Audio bunyi ${phonemeFile.slice(0, 1)} belum tersedia; nama huruf tetap bisa didengar.`,
      );
    this.#duckMusic(false);
    return played;
  }

  async speakSongLyrics(lines, onLine = null) {
    return this.speakSequence(lines, { rate: 0.83, pitch: 1.08, onLine });
  }

  async maybePlayPhoebe() {
    if (!this.unlocked || performance.now() - this.lastPhoebeAt < 12000)
      return false;
    this.lastPhoebeAt = performance.now();
    this.cancelTeacher();
    this.#duckMusic(true);
    try {
      this.phoebeAudio.currentTime = 0;
      this.phoebeAudio.volume = this.phoebeVolume;
      await this.phoebeAudio.play();
      await new Promise((resolve) => {
        this.phoebeAudio.addEventListener("ended", resolve, { once: true });
        this.phoebeAudio.addEventListener("error", resolve, { once: true });
      });
      this.#duckMusic(false);
      return true;
    } catch {
      this.#duckMusic(false);
      return false;
    }
  }

  #duckMusic(ducked) {
    if (!this.music.paused)
      this.music.volume = ducked ? this.musicVolume * 0.28 : this.musicVolume;
  }

  async #playLocalVoice(path, token) {
    if (token !== this.voiceToken || !this.localVoiceFiles.has(path))
      return false;
    this.teacherAudio.pause();
    this.teacherAudio.src = path;
    this.teacherAudio.volume = this.teacherVolume;
    this.teacherAudio.currentTime = 0;
    try {
      await this.teacherAudio.play();
      await new Promise((resolve) => {
        this.teacherAudio.onended = resolve;
        this.teacherAudio.onerror = resolve;
      });
      return token === this.voiceToken && !this.teacherAudio.error;
    } catch {
      return false;
    }
  }

  async #speakBrowser(text, { token, rate, pitch }) {
    if (!("speechSynthesis" in window) || token !== this.voiceToken)
      return false;
    return new Promise((resolve) => {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "id-ID";
      utterance.rate = rate;
      utterance.pitch = pitch;
      utterance.volume = this.teacherVolume;
      if (this.speechVoice) utterance.voice = this.speechVoice;
      utterance.onend = () => resolve(true);
      utterance.onerror = () => resolve(false);
      speechSynthesis.speak(utterance);
    });
  }
}
