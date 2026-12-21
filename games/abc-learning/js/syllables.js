import { SYLLABLE_ROWS, VOWEL_COLUMNS } from "./alphabet.js";

export function renderSyllables(stage) {
  stage.replaceChildren();
  const wrap = document.createElement("div");
  wrap.className = "stage-content";
  wrap.innerHTML =
    '<h1 class="stage-title">Belajar suku kata</h1><div class="syllable-grid"></div>';
  const grid = wrap.querySelector(".syllable-grid");
  SYLLABLE_ROWS.forEach((consonant) => {
    VOWEL_COLUMNS.forEach((vowel) => {
      const syllable = consonant + vowel;
      const button = document.createElement("button");
      button.className = "letter-tile syllable-tile";
      button.type = "button";
      button.dataset.action = "syllable";
      button.dataset.syllable = syllable;
      button.setAttribute("aria-label", `Suku kata ${syllable}`);
      button.innerHTML = `<span class="syllable-part">${consonant}</span><span class="syllable-part">${vowel}</span>`;
      grid.append(button);
    });
  });
  stage.append(wrap);
}
