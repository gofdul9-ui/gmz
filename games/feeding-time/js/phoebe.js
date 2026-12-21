const EXPRESSION_FILES = {
  happy: "04_senang.webp",
  curious: "07_bingung.webp",
  surprised: "05_terkejut.webp",
  laugh: "11_tertawa.webp",
  love: "10_jatuh_cinta.webp",
  angry: "01_marah.webp",
  moved: "03_terharu.webp",
  sleepy: "08_ngantuk.webp",
};

export class Phoebe {
  constructor() {
    this.images = new Map();
    this.mood = "happy";
    this.time = 0;
    this.lookX = 0;
    this.lookY = 0;
    this.blinkIn = 3.5;
    this.blinkTime = 0;
    this.cheerTime = 0;
    this.surpriseTime = 0;
    for (const [mood, file] of Object.entries(EXPRESSION_FILES)) {
      const image = new Image();
      image.src = new URL(
        `../../../assets/mascot/expressions/optimized/${file}`,
        import.meta.url,
      ).href;
      this.images.set(mood, image);
    }
    this.fallback = new Image();
    this.fallback.src = new URL(
      "../../../assets/mascot/expressions/04_senang.png",
      import.meta.url,
    ).href;
  }

  setMood(mood) {
    if (mood in EXPRESSION_FILES) this.mood = mood;
  }

  surprise() {
    this.surpriseTime = 1.15;
    this.setMood("surprised");
  }

  celebrate() {
    this.cheerTime = 1.8;
    this.surpriseTime = Math.max(this.surpriseTime, 0.6);
    this.setMood("love");
  }

  lookAt(x, y, layout) {
    this.lookX = Math.max(-1, Math.min(1, (x - layout.phoebe.x) / 190));
    this.lookY = Math.max(-1, Math.min(1, (y - layout.phoebe.y) / 220));
  }

  update(dt) {
    this.time += dt;
    this.cheerTime = Math.max(0, this.cheerTime - dt);
    this.surpriseTime = Math.max(0, this.surpriseTime - dt);
    this.blinkIn -= dt;
    if (this.blinkIn <= 0 && this.blinkTime === 0) {
      this.blinkTime = 0.16;
      this.blinkIn = 4.2 + Math.random() * 2.2;
    }
    if (this.blinkTime > 0) this.blinkTime = Math.max(0, this.blinkTime - dt);
  }

  draw(ctx, now, layout) {
    let image = this.images.get(this.mood);
    if (this.blinkTime > 0 && this.mood === "happy")
      image = this.images.get("laugh");
    if (!image?.complete || !image.naturalWidth) image = this.fallback;
    if (!image?.complete || !image.naturalWidth) return;

    const { x, y } = layout.phoebe;
    const cheering = this.cheerTime > 0;
    const surprised = this.surpriseTime > 0;
    const bobRate = cheering ? 8 : surprised ? 11 : 1.25;
    const bobHeight = cheering ? 8 : surprised ? 11 : 2.3;
    const bob = Math.sin(now * bobRate) * bobHeight;
    const glance =
      Math.sin(now * 0.42) * 0.012 +
      this.lookX * 0.018 +
      this.lookY * 0.006 +
      (cheering ? Math.sin(now * 7) * 0.035 : 0) +
      (surprised ? Math.sin(now * 10) * 0.025 : 0);
    const emphasis = cheering
      ? 1 + Math.sin(this.cheerTime * 13) * 0.035
      : surprised
        ? 1 + Math.sin(this.surpriseTime * 15) * 0.065
        : 1;
    ctx.save();
    ctx.translate(x, y + bob);
    if (surprised) {
      const pulse = 1.08 + (1.15 - this.surpriseTime) * 0.45;
      ctx.globalAlpha = this.surpriseTime / 1.15;
      ctx.strokeStyle = "#fff4ad";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, -12, 116 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.rotate(glance);
    ctx.scale(emphasis, emphasis);
    ctx.drawImage(image, -130, -146, 260, 292);
    if (surprised) {
      ctx.font = "bold 30px ui-rounded, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff5b8";
      ctx.strokeStyle = "#ee9f7f";
      ctx.lineWidth = 4;
      ctx.strokeText("!", 97, -107);
      ctx.fillText("!", 97, -107);
    }
    if (cheering) {
      for (let i = 0; i < 5; i += 1) {
        const angle = (Math.PI * 2 * i) / 5 + now * 1.4;
        const radius = 133 + Math.sin(now * 5 + i) * 6;
        ctx.globalAlpha = 0.65 + Math.sin(now * 4 + i) * 0.2;
        ctx.fillStyle = i % 2 ? "#fff0a6" : "#ffb9d0";
        ctx.font = "16px sans-serif";
        ctx.fillText(
          "✦",
          Math.cos(angle) * radius,
          Math.sin(angle) * radius - 10,
        );
      }
    }
    ctx.restore();
  }
}
