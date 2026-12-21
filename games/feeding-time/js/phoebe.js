const EXPRESSION_FILES = {
  happy: "04_senang.webp",
  curious: "07_bingung.webp",
  surprised: "05_terkejut.webp",
  laugh: "11_tertawa.webp",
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

  lookAt(x, y, layout) {
    this.lookX = Math.max(-1, Math.min(1, (x - layout.phoebe.x) / 190));
    this.lookY = Math.max(-1, Math.min(1, (y - layout.phoebe.y) / 220));
  }

  update(dt) {
    this.time += dt;
    this.blinkIn -= dt;
    if (this.blinkIn <= 0 && this.blinkTime === 0) {
      this.blinkTime = 0.16;
      this.blinkIn = 4.2 + Math.random() * 2.2;
    }
    if (this.blinkTime > 0) this.blinkTime = Math.max(0, this.blinkTime - dt);
  }

  draw(ctx, now) {
    let image = this.images.get(this.mood);
    if (this.blinkTime > 0 && this.mood === "happy")
      image = this.images.get("laugh");
    if (!image?.complete || !image.naturalWidth) image = this.fallback;
    if (!image?.complete || !image.naturalWidth) return;

    const bob = Math.sin(now * 1.25) * 2.3;
    const glance =
      Math.sin(now * 0.42) * 0.012 + this.lookX * 0.018 + this.lookY * 0.006;
    ctx.save();
    ctx.translate(93, 606 + bob);
    ctx.rotate(glance);
    ctx.drawImage(image, -91, -99, 182, 198);
    ctx.restore();
  }
}
