const EXPRESSIONS = {
  happy: { file: "04_senang.webp", label: "senang" },
  excited: { file: "11_tertawa.webp", label: "tertawa" },
  thinking: { file: "07_bingung.webp", label: "bingung" },
  surprised: { file: "05_terkejut.webp", label: "terkejut" },
  sad: { file: "02_sedih.webp", label: "sedih" },
  moved: { file: "03_terharu.webp", label: "terharu" },
  shy: { file: "06_malu.webp", label: "malu" },
  sleepy: { file: "08_ngantuk.webp", label: "mengantuk" },
  playful: { file: "09_usil.webp", label: "usil" },
  love: { file: "10_jatuh_cinta.webp", label: "jatuh cinta" },
  dizzy: { file: "12_pusing.webp", label: "pusing" },
  angry: { file: "01_marah.webp", label: "marah" },
};

export class Mascot {
  constructor(element, expressionsUrl, fallbackUrl) {
    this.element = element;
    this.expressionsUrl = expressionsUrl;
    this.fallbackUrl = fallbackUrl;
  }

  render() {
    this.image = this.element.querySelector(".mascot__art");
    if (!this.image) {
      this.image = document.createElement("img");
      this.image.className = "mascot__art";
      this.element.prepend(this.image);
    }
    this.image.addEventListener("error", () => {
      if (this.image.dataset.fallbackApplied === "true") return;
      this.image.dataset.fallbackApplied = "true";
      this.image.src = this.fallbackUrl;
      this.image.alt = "Ilustrasi sementara Phoebicubi";
    });
    this.setExpression("happy");
  }

  setExpression(mood = "happy") {
    const expression = EXPRESSIONS[mood] || EXPRESSIONS.happy;
    const nextUrl = new URL(expression.file, this.expressionsUrl).href;
    if (this.image.dataset.expression === mood) return;
    this.image.dataset.expression = mood;
    this.image.dataset.fallbackApplied = "false";
    this.image.alt = `Phoebicubi sedang ${expression.label}`;
    this.image.src = nextUrl;
  }

  react(mood = "happy", message = "") {
    this.element.dataset.mood = mood;
    this.setExpression(mood);
    this.element.classList.remove("mascot--bounce");
    void this.element.offsetWidth;
    this.element.classList.add("mascot--bounce");
    const bubble = this.element.querySelector(".mascot__bubble");
    if (bubble) bubble.textContent = message;
  }
}
