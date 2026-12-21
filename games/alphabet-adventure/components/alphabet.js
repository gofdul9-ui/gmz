export class AlphabetView {
  constructor({ data, letterEl, wordEl, pictureEl, boardEl, onSelect }) {
    Object.assign(this, {
      data,
      letterEl,
      wordEl,
      pictureEl,
      boardEl,
      onSelect,
    });
    this.index = 0;
  }
  get current() {
    return this.data[this.index];
  }
  show(index) {
    this.index = (index + this.data.length) % this.data.length;
    const item = this.current;
    this.letterEl.textContent = item.letter;
    this.wordEl.textContent = item.word;
    this.pictureEl.textContent = item.emoji;
    this.pictureEl.setAttribute("aria-label", item.word);
    this.pictureEl.dataset.animal = item.animal || "";
    const position = document.querySelector("#stage-position");
    if (position)
      position.textContent = `${String(this.index + 1).padStart(2, "0")} / ${this.data.length}`;
    this.letterEl.classList.remove("letter-pop");
    this.pictureEl.classList.remove("picture-pop");
    requestAnimationFrame(() => {
      this.letterEl.classList.add("letter-pop");
      this.pictureEl.classList.add("picture-pop");
    });
    this.renderBoard();
  }
  renderBoard(target = "") {
    this.boardEl.innerHTML = this.data
      .map(
        (item, index) => `
      <button class="letter-tile ${index === this.index ? "is-current" : ""} ${target === item.letter ? "is-target" : ""}"
        type="button" data-index="${index}" aria-label="Huruf ${item.letter}" aria-pressed="${index === this.index}">
        <span>${item.letter}</span><small>${item.emoji}</small>
      </button>`,
      )
      .join("");
    this.boardEl
      .querySelectorAll(".letter-tile")
      .forEach((button) =>
        button.addEventListener("click", () =>
          this.onSelect(Number(button.dataset.index)),
        ),
      );
  }
}
