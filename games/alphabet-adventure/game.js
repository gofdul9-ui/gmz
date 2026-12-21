import { GAME_CONFIG } from "./config.js";
import { AudioManager } from "./components/audio-manager.js";
import { AlphabetView } from "./components/alphabet.js";
import { Mascot } from "./components/mascot.js";
import { Navigation } from "./components/navigation.js";
import { Progress } from "./components/progress.js";
import { confetti } from "./components/animation.js";

const $ = (selector) => document.querySelector(selector);
const audio = new AudioManager(GAME_CONFIG.audioManifest, GAME_CONFIG.audio);
const progress = new Progress(GAME_CONFIG.progressKey);
const mascot = new Mascot(
  $("#mascot"),
  GAME_CONFIG.mascotExpressions,
  GAME_CONFIG.mascotFallback.href,
);

const mascotAudioLink = document.querySelector("#mascot-audio");
if (mascotAudioLink) mascotAudioLink.href = GAME_CONFIG.mascotAudioPage;
let alphabet;
let mode = "learn";
let challenge = null;
let started = false;
let navigation;
let challengeLocked = false;
let challengeTimer = null;

function announce(text, mood = "happy") {
  $("#message").textContent = text;
  mascot.react(
    mood,
    mood === "excited"
      ? "Hebat!"
      : mood === "thinking"
        ? "Coba cari!"
        : "Asyik!",
  );
}
function updateProgress() {
  $("#progress-count").textContent = `${progress.state.seen.length} / 26 huruf`;
}
function startAudio() {
  if (started) return;
  started = true;
  audio.unlock();
  audio.playMusic(mode === "learn" ? "learning" : "adventure");
}
function playClick(key = "tap") {
  startAudio();
  audio.playSFX(key);
}

async function init() {
  mascot.render();
  const response = await fetch(GAME_CONFIG.alphabetData);
  if (!response.ok) throw new Error("Data alfabet tidak dapat dimuat.");
  const data = await response.json();
  alphabet = new AlphabetView({
    data,
    letterEl: $("#letter"),
    wordEl: $("#word"),
    pictureEl: $("#picture"),
    boardEl: $("#letter-board"),
    onSelect: chooseLetter,
  });
  alphabet.show(0);
  updateProgress();
  navigation = new Navigation({
    onMode: setMode,
    onPrevious: () => changeLetter(-1),
    onNext: () => changeLetter(1),
  });
  $("#letter").addEventListener("click", touchLetter);
  $("#picture").addEventListener("click", touchPicture);
  $("#sound-toggle").addEventListener("click", toggleSound);
  document.addEventListener("pointerdown", startAudio, { once: true });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") $("#sound-toggle").focus();
  });
  audio.addEventListener("ready", () => {
    $("#audio-status").textContent = "Audio lokal siap dimuat.";
    if (started) audio.playMusic(mode === "learn" ? "learning" : "adventure");
  });
  audio.addEventListener("loading", () => {
    $("#audio-status").textContent = "Memuat audio lokal…";
  });
  audio.addEventListener("unsupported", () => {
    $("#audio-status").textContent =
      "Format audio tidak didukung pada browser ini.";
  });
  audio.addEventListener("asseterror", ({ detail }) => {
    console.info("Aset audio lokal belum dapat dimuat:", detail.url);
    $("#audio-status").textContent = "Sebagian audio lokal tidak dapat dimuat.";
  });
  audio.addEventListener("missing", ({ detail }) => {
    if (detail.type === "animal")
      announce(
        `Suara ${alphabet.current.word} belum tersedia. Kita tetap bisa belajar gambarnya!`,
      );
    if (detail.type === "voiceOver")
      announce(
        `Rekaman suara Phoebicubi untuk huruf ${alphabet.current.letter} belum tersedia.`,
      );
  });
  await audio.preloadAudio();
}

function changeLetter(step) {
  if (mode !== "learn") return;
  playClick("transition");
  alphabet.show(alphabet.index + step);
  announce(`${alphabet.current.hint}! Sentuh huruf atau gambarnya.`);
}

function chooseLetter(index) {
  startAudio();
  if (mode === "find-letter") {
    const selected = alphabet.data[index];
    if (selected.letter === challenge.letter)
      completeChallenge(index, `${selected.letter}! Kamu menemukannya!`);
    else {
      audio.playSFX("tryAgain");
      announce("Hampir! Coba cari huruf yang Phoebicubi minta.", "thinking");
    }
    return;
  }
  if (mode !== "learn") return;
  playClick("pop");
  alphabet.show(index);
  progress.markSeen(alphabet.current.letter);
  updateProgress();
  announce(
    `${alphabet.current.hint}! Hebat, kamu memilih ${alphabet.current.letter}.`,
  );
}

function touchLetter() {
  startAudio();
  if (mode === "find-letter") return;
  playClick("pop");
  if (mode === "find-picture") {
    if (alphabet.current.letter === challenge.letter)
      completeChallenge(
        alphabet.index,
        `Benar! ${challenge.word} dimulai dengan ${challenge.letter}.`,
      );
    return;
  }
  progress.markSeen(alphabet.current.letter);
  updateProgress();
  $("#letter").classList.remove("letter-pop");
  void $("#letter").offsetWidth;
  $("#letter").classList.add("letter-pop");
  announce(`Ini huruf ${alphabet.current.letter}. ${alphabet.current.hint}!`);
  audio.playVoice(`letter-${alphabet.current.letter.toLowerCase()}`);
}

function touchPicture() {
  startAudio();
  if (mode === "find-picture") {
    if (alphabet.current.letter === challenge.letter)
      completeChallenge(alphabet.index, `Betul! Ini ${challenge.word}.`);
    return;
  }
  if (mode !== "learn") return;
  playClick("sparkle");
  $("#picture").classList.remove("picture-pop");
  void $("#picture").offsetWidth;
  $("#picture").classList.add("picture-pop");
  progress.markSeen(alphabet.current.letter);
  updateProgress();
  if (alphabet.current.animal) audio.playAnimalSound(alphabet.current.animal);
  else
    announce(
      `Ini ${alphabet.current.word}. Suara rekamannya belum tersedia, tapi gambarnya bisa kita pelajari!`,
    );
}

function setMode(nextMode) {
  startAudio();
  window.clearTimeout(challengeTimer);
  challengeLocked = false;
  mode = nextMode;
  challenge = null;
  navigation.setMode(mode);
  document.body.dataset.mode = mode;
  audio.playSFX("transition");
  if (mode === "learn") {
    audio.playMusic("learning");
    $("#stage-kicker").textContent = "HURUF KITA HARI INI";
    $("#prompt").textContent = "Sentuh hurufnya, ya!";
    alphabet.show(alphabet.index);
    alphabet.renderBoard();
    announce("Pilih huruf atau gambarnya untuk belajar bersama!");
  } else if (mode === "find-letter") {
    audio.playMusic("adventure");
    beginLetterChallenge();
  } else {
    audio.playMusic("adventure");
    beginPictureChallenge();
  }
}

function beginLetterChallenge() {
  const item = randomDifferent(alphabet.current);
  challenge = item;
  $("#stage-kicker").textContent = "BANTU PHOEBICUBI";
  $("#prompt").textContent = `Yuk cari huruf ${item.letter}!`;
  $("#letter").textContent = "❔";
  $("#word").textContent = "Huruf apa ya?";
  $("#picture").textContent = "🔍";
  alphabet.renderBoard();
  announce(
    `Boleh bantu Phoebicubi menemukan huruf ${item.letter}?`,
    "thinking",
  );
}

function beginPictureChallenge() {
  const item = randomDifferent(alphabet.current);
  challenge = item;
  $("#stage-kicker").textContent = "TEMUKAN GAMBAR";
  $("#prompt").textContent = `Mana gambar ${item.word}?`;
  $("#letter").textContent = "❔";
  $("#word").textContent = "Pilih gambarnya!";
  $("#picture").textContent = "🔍";
  const choices = [item];
  while (choices.length < 3) {
    const candidate =
      alphabet.data[Math.floor(Math.random() * alphabet.data.length)];
    if (!choices.some((choice) => choice.letter === candidate.letter))
      choices.push(candidate);
  }
  choices.sort(() => Math.random() - 0.5);
  $("#letter-board").innerHTML = choices
    .map(
      (choice) =>
        `<button class="picture-choice" type="button" data-letter="${choice.letter}" aria-label="Gambar ${choice.word}"><span>${choice.emoji}</span><small>${choice.word}</small></button>`,
    )
    .join("");
  $("#letter-board")
    .querySelectorAll(".picture-choice")
    .forEach((button) =>
      button.addEventListener("click", () => {
        startAudio();
        if (button.dataset.letter === challenge.letter)
          completeChallenge(
            alphabet.data.findIndex(
              (entry) => entry.letter === challenge.letter,
            ),
            `Iya! ${challenge.word} dimulai dengan ${challenge.letter}.`,
          );
        else {
          audio.playSFX("tryAgain");
          announce("Belum, yuk coba gambar yang Phoebicubi minta!", "thinking");
        }
      }),
    );
  announce(`Bisa temukan gambar ${item.word}?`, "thinking");
}

function randomDifferent(current) {
  let candidate =
    alphabet.data[Math.floor(Math.random() * alphabet.data.length)];
  while (alphabet.data.length > 1 && candidate.letter === current.letter)
    candidate = alphabet.data[Math.floor(Math.random() * alphabet.data.length)];
  return candidate;
}

function completeChallenge(index, message) {
  if (challengeLocked) return;
  challengeLocked = true;
  playClick("success");
  audio.playMusic("celebration");
  alphabet.show(index);
  progress.markSeen(alphabet.current.letter);
  progress.celebrate();
  updateProgress();
  confetti($("#confetti"));
  announce(message, "excited");
  challengeTimer = window.setTimeout(() => {
    challengeLocked = false;
    if (mode === "find-letter") beginLetterChallenge();
    if (mode === "find-picture") beginPictureChallenge();
    if (mode !== "learn") audio.playMusic("adventure");
  }, 1500);
}

function toggleSound() {
  const button = $("#sound-toggle");
  if (audio.muted) {
    audio.unmuteAll();
    button.textContent = "🔊";
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", "Matikan suara");
    startAudio();
    audio.playMusic(mode === "learn" ? "learning" : "adventure");
  } else {
    audio.muteAll();
    button.textContent = "🔇";
    button.setAttribute("aria-pressed", "true");
    button.setAttribute("aria-label", "Nyalakan suara");
  }
}

init().catch((error) => {
  console.error(error);
  $("#message").textContent =
    "Maaf, permainan belum bisa dimuat. Coba muat ulang halaman.";
});
