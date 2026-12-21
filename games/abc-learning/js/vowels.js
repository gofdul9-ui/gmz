import { VOWELS } from "./alphabet.js";

export function renderVowels(stage) {
  stage.replaceChildren();
  const row = document.createElement("div");
  row.className = "stage-content";
  row.innerHTML =
    '<h1 class="stage-title">Lima huruf vokal</h1><div class="vowel-row"></div>';
  const grid = row.querySelector(".vowel-row");
  VOWELS.forEach((letter, index) => {
    const button = document.createElement("button");
    button.className = "letter-tile vowel-tile";
    button.type = "button";
    button.dataset.action = "vowel";
    button.dataset.letter = letter;
    button.setAttribute("aria-label", `Huruf vokal ${letter}`);
    button.textContent = letter;
    button.style.setProperty("--order", index);
    grid.append(button);
  });
  stage.append(row);
}
