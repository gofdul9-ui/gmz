import { AudioManager } from "./audio.js";
import { animateMerge, animateTouch } from "./animations.js";
import { LETTER_NAMES, PHONEMES, SONGS, syllableExample } from "./alphabet.js";
import { Interaction } from "./interaction.js";
import { Phoebe } from "./phoebe.js";
import { renderPhonics } from "./phonics.js";
import { renderSyllables } from "./syllables.js";
import { renderVowels } from "./vowels.js";

const MODES = ["vowels", "alphabet", "phonics", "syllables", "songs"];
const modeLabels = ["Vokal", "Alfabet", "Bunyi", "Suku kata", "Lagu"];
const stage = document.querySelector("#stage");
const dots = document.querySelector("#mode-dots");
const objectCard = document.querySelector("#object-reveal");
const objectEmoji = document.querySelector("#object-emoji");
const objectName = document.querySelector("#object-name");
const status = document.querySelector("#audio-status");
const liveStatus = document.querySelector("#live-status");
const phoebeButton = document.querySelector("#phoebe");
const phoebeImage = document.querySelector("#phoebe-image");
const phoebe = new Phoebe(phoebeButton, phoebeImage);
const audio = new AudioManager({
  onStatus: (message) => {
    status.textContent = message;
  },
});
const alphabet = await fetch(
  new URL("../data/alphabet.json", import.meta.url),
).then((response) => {
  if (!response.ok) throw new Error("Tidak dapat membuka data alfabet lokal.");
  return response.json();
});

let modeIndex = 0;
let selectedItem = null;
let started = false;
let lastTime = performance.now();
let idleTimer = 0;
let lyricNode = null;
let transitionTimer;

MODES.forEach((mode, index) => {
  const dot = document.createElement("span");
  dot.className = `mode-dot${index === 0 ? " active" : ""}`;
  dot.dataset.mode = mode;
  dots.append(dot);
});

function begin() {
  if (started) return;
  started = true;
  audio.unlock();
  audio.playMusic("vowel-background.mp3");
}

function setMode(index, { automatic = false } = {}) {
  modeIndex = (index + MODES.length) % MODES.length;
  const mode = MODES[modeIndex];
  selectedItem = null;
  hideObject();
  removeLyrics();
  audio.cancelTeacher();
  audio.playEffect("transition");
  dots
    .querySelectorAll(".mode-dot")
    .forEach((dot, i) => dot.classList.toggle("active", i === modeIndex));
  liveStatus.textContent = `Aktivitas ${modeLabels[modeIndex]}`;
  if (mode === "vowels") {
    renderVowels(stage);
    if (started) audio.playMusic("vowel-background.mp3");
  } else if (mode === "alphabet") {
    renderAlphabet();
    if (started) audio.playMusic("abc-background.mp3");
  } else if (mode === "phonics") {
    renderPhonics(stage);
    if (started) audio.playMusic("abc-background.mp3");
  } else if (mode === "syllables") {
    renderSyllables(stage);
    if (started) audio.playMusic("abc-background.mp3");
  } else {
    renderSongs();
    if (started) audio.playMusic("abc-background.mp3");
  }
  if (automatic) {
    phoebe.setMood("curious");
    window.setTimeout(() => phoebe.setMood("happy"), 900);
  }
  resetIdle();
}

function renderAlphabet() {
  stage.replaceChildren();
  const wrap = document.createElement("div");
  wrap.className = "stage-content";
  wrap.innerHTML =
    '<h1 class="stage-title">Alfabet A sampai Z</h1><div class="alphabet-grid"></div>';
  const grid = wrap.querySelector(".alphabet-grid");
  alphabet.forEach((entry, index) => {
    const button = document.createElement("button");
    button.className = "letter-tile alphabet-tile";
    button.type = "button";
    button.dataset.action = "alphabet";
    button.dataset.index = String(index);
    button.textContent = entry.letter;
    button.setAttribute(
      "aria-label",
      `Huruf ${entry.letter}, ${entry.word}${entry.special ? ", contoh khusus" : ""}`,
    );
    if (entry.special) button.dataset.special = "true";
    grid.append(button);
  });
  stage.append(wrap);
}

function renderSongs() {
  stage.replaceChildren();
  const wrap = document.createElement("div");
  wrap.className = "stage-content";
  wrap.innerHTML =
    '<h1 class="stage-title">Lagu alfabet dan vokal</h1><div class="song-stack"></div>';
  const stack = wrap.querySelector(".song-stack");
  for (const [id, song] of Object.entries(SONGS)) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "song-card";
    button.dataset.action = "song";
    button.dataset.song = id;
    button.innerHTML = `${song.title}<span>${song.label}</span>`;
    stack.append(button);
  }
  stage.append(wrap);
}

function showObject(emoji, name, item = null) {
  selectedItem = item;
  objectEmoji.textContent = emoji;
  objectName.textContent = name;
  objectCard.hidden = false;
  objectCard.classList.remove("reveal");
  void objectCard.offsetWidth;
  objectCard.classList.add("reveal");
}

function hideObject() {
  objectCard.hidden = true;
  objectCard.classList.remove("reveal");
}

function showLyrics(text = "") {
  if (!lyricNode) {
    lyricNode = document.createElement("p");
    lyricNode.className = "lyric";
    lyricNode.setAttribute("aria-live", "polite");
    document.querySelector("#game").append(lyricNode);
  }
  lyricNode.textContent = text;
}

function removeLyrics() {
  lyricNode?.remove();
  lyricNode = null;
}

function react(letter) {
  phoebe.reactToLetter(letter);
  phoebeButton.classList.remove("is-pointing");
  void phoebeButton.offsetWidth;
  phoebeButton.classList.add("is-pointing");
}

function choose(target) {
  if (!target) return;
  const action = target.dataset.action;
  if (!action) return;
  begin();
  resetIdle();
  target.classList.remove("is-active", "tile-wiggle", "syllable-join");
  void target.offsetWidth;
  target.classList.add("is-active");
  animateTouch(target);
  const effect =
    action === "song"
      ? "sparkle"
      : action === "vowel"
        ? "vowel"
        : action === "syllable"
          ? "merge"
          : action === "phoneme"
            ? "bounce"
            : "pop";
  audio.playEffect(effect);

  if (action === "vowel") {
    const letter = target.dataset.letter;
    const item = alphabet.find((entry) => entry.letter === letter);
    showObject(item.emoji, item.word, { ...item, type: "vowel" });
    react(letter);
    audio.speakVowel(letter);
  } else if (action === "alphabet") {
    const item = alphabet[Number(target.dataset.index)];
    showObject(item.emoji, item.word, { ...item, type: "alphabet" });
    react(item.letter);
    audio.speakLetter(
      LETTER_NAMES[item.letter.charCodeAt(0) - 65],
      item.letter,
      item.word,
    );
  } else if (action === "phoneme") {
    const item = PHONEMES.find(
      (entry) => entry.letter === target.dataset.letter,
    );
    showObject("🔤", `${item.letter} · ${item.sound}`, {
      ...item,
      type: "phoneme",
    });
    react(item.letter);
    audio.speakPhonemeName(item.name, item.file);
  } else if (action === "syllable") {
    const syllable = target.dataset.syllable;
    const example = syllableExample(syllable);
    showObject(example?.[1] || "✨", example?.[0] || syllable, {
      syllable,
      type: "syllable",
      example,
    });
    animateMerge(target);
    react(syllable[0]);
    audio.speakSyllable(syllable, example?.[0]);
  } else if (action === "song") {
    const song = SONGS[target.dataset.song];
    if (!song) return;
    hideObject();
    removeLyrics();
    audio.playMusic(song.music);
    showLyrics("♫");
    phoebeButton.classList.add("is-dancing");
    audio
      .speakSongLyrics(song.lyrics, (line) => showLyrics(line))
      .finally(() => {
        phoebeButton.classList.remove("is-dancing");
        phoebe.setMood("happy");
      });
    phoebe.setMood("happy", { speaking: true });
    window.setTimeout(
      () => phoebe.setMood("happy"),
      Math.max(1800, song.lyrics.length * 1800),
    );
  }
}

function tap({ target }) {
  if (!target) return;
  if (target === phoebeButton || target.closest?.("#phoebe")) {
    begin();
    resetIdle();
    phoebe.setMood("laugh", { speaking: true });
    audio.maybePlayPhoebe();
    window.setTimeout(() => phoebe.setMood("happy"), 1200);
    return;
  }
  if (target === objectCard || target.closest?.("#object-reveal")) {
    if (!selectedItem) return;
    begin();
    resetIdle();
    audio.playEffect("sparkle");
    if (selectedItem.type === "vowel")
      audio.speakWordPhrase(selectedItem.letter, selectedItem.word);
    else if (selectedItem.type === "syllable")
      audio.speakSyllable(selectedItem.syllable, selectedItem.example?.[0]);
    else if (selectedItem.type === "alphabet")
      audio.speakLetter(
        LETTER_NAMES[selectedItem.letter.charCodeAt(0) - 65],
        selectedItem.letter,
        selectedItem.word,
      );
    react(selectedItem.letter || "A");
    return;
  }
  choose(target);
}

function swipe(info) {
  resetIdle();
  if (info.phase === "move") {
    const target = info.target;
    if (target && Math.abs(info.totalX) < 90) {
      target.style.setProperty(
        "--swipe-x",
        `${Math.max(-28, Math.min(28, info.totalX * 0.18))}px`,
      );
      target.style.transform = `translate(${Math.max(-18, Math.min(18, info.totalX * 0.12))}px, ${Math.max(-10, Math.min(10, info.totalY * 0.08))}px) scale(1.035)`;
    }
    return;
  }
  info.target?.style.removeProperty("transform");
  info.target?.style.removeProperty("--swipe-x");
  if (
    Math.abs(info.totalX) > 90 &&
    Math.abs(info.totalX) > Math.abs(info.totalY) * 1.2
  ) {
    begin();
    setMode(modeIndex + (info.totalX < 0 ? 1 : -1));
    audio.playEffect("sparkle");
  } else if (info.target) {
    info.target.classList.add("tile-wiggle");
    audio.playEffect("sparkle");
  }
}

function resetIdle() {
  idleTimer = 0;
  window.clearTimeout(transitionTimer);
  transitionTimer = window.setTimeout(
    () => setMode(modeIndex + 1, { automatic: true }),
    52000,
  );
}

new Interaction(document.querySelector("#game"), {
  onTap: tap,
  onSwipe: swipe,
});
phoebeButton.addEventListener("click", (event) => event.preventDefault());
objectCard.addEventListener("click", (event) => event.preventDefault());
renderVowels(stage);
resetIdle();

function tick(now) {
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  phoebe.update(dt);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
