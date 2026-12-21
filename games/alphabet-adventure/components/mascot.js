export class Mascot {
  constructor(element, imageUrl) {
    this.element = element;
    this.imageUrl = imageUrl;
  }
  render() {
    this.element.innerHTML = `<img class="mascot__art" src="${this.imageUrl}" alt="Phoebicubi, teman belajar" />`;
  }
  react(mood = "happy", message = "") {
    this.element.dataset.mood = mood;
    this.element.classList.remove("mascot--bounce");
    void this.element.offsetWidth;
    this.element.classList.add("mascot--bounce");
    const bubble = this.element.querySelector(".mascot__bubble");
    if (bubble) bubble.textContent = message;
  }
}
