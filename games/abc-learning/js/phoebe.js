const EXPRESSIONS = {
  happy: "04_senang.webp",
  laugh: "11_tertawa.webp",
  curious: "07_bingung.webp",
  surprised: "05_terkejut.webp",
  love: "10_jatuh_cinta.webp",
};

export class Phoebe {
  constructor(button, image) {
    this.button = button;
    this.image = image;
    this.base = new URL(
      "../../../assets/mascot/expressions/optimized/",
      import.meta.url,
    );
    this.current = "happy";
    this.timer = 0;
    this.blink = 0;
    this.setMood("happy");
  }

  setMood(mood = "happy", { speaking = false, pointing = false } = {}) {
    this.current = mood in EXPRESSIONS ? mood : "happy";
    this.image.src = new URL(EXPRESSIONS[this.current], this.base).href;
    this.button.classList.toggle("is-speaking", speaking);
    this.button.classList.toggle("is-pointing", pointing);
    this.button.classList.toggle(
      "is-happy",
      this.current === "happy" || this.current === "laugh",
    );
    this.button.setAttribute(
      "aria-label",
      `Phoebe Chubby ${this.current === "happy" ? "tersenyum" : "bereaksi"}`,
    );
    this.timer = 0.9;
  }

  reactToLetter(letter) {
    const mood =
      letter === "I" ? "curious" : letter === "U" ? "surprised" : "happy";
    this.setMood(mood, { speaking: true, pointing: true });
    window.setTimeout(() => {
      if (this.current === mood) this.setMood("happy");
    }, 1450);
  }

  update(dt) {
    this.timer -= dt;
    if (this.timer <= 0 && Math.random() < dt * 0.08) {
      this.image.classList.remove("blink");
      void this.image.offsetWidth;
      this.image.classList.add("blink");
      this.timer = 4 + Math.random() * 3;
    }
  }
}
