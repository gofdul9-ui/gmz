import { PHONEMES } from "./alphabet.js";

export function renderPhonics(stage) {
  stage.replaceChildren();
  const wrap = document.createElement("div");
  wrap.className = "stage-content";
  wrap.innerHTML =
    '<h1 class="stage-title">Bunyi huruf</h1><div class="phonics-grid"></div>';
  const grid = wrap.querySelector(".phonics-grid");
  PHONEMES.forEach(({ letter, name, sound, file }) => {
    const button = document.createElement("button");
    button.className = "letter-tile phonics-tile";
    button.type = "button";
    button.dataset.action = "phoneme";
    button.dataset.letter = letter;
    button.dataset.name = name;
    button.dataset.sound = sound;
    button.dataset.file = file;
    button.setAttribute("aria-label", `Nama huruf ${letter}, bunyi ${sound}`);
    button.innerHTML = `<span>${letter}</span><small>${sound}</small>`;
    grid.append(button);
  });
  stage.append(wrap);
}
