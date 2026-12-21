const EXPRESSION_FILES = {
  happy: "04_senang.webp",
  laugh: "11_tertawa.webp",
  surprised: "05_terkejut.webp",
  love: "10_jatuh_cinta.webp",
  curious: "07_bingung.webp",
  angry: "01_marah.webp",
};

export class Phoebe {
  constructor() {
    this.images = new Map();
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
    this.mood = "happy";
    this.lookX = 0;
    this.lookY = 0;
    this.blinkTimer = 3 + Math.random() * 2;
    this.blinking = 0;
    this.waveTimer = 7 + Math.random() * 5;
    this.waving = 0;
    this.time = 0;
    this.ridePose = null;
  }

  setMood(mood) {
    if (mood in EXPRESSION_FILES) this.mood = mood;
  }

  lookAt(x, y, layout) {
    this.lookX = Math.max(-1, Math.min(1, (x - layout.phoebe.x) / 210));
    this.lookY = Math.max(-1, Math.min(1, (y - layout.phoebe.y) / 230));
  }

  wave() {
    this.waving = 1.25;
    this.waveTimer = 8 + Math.random() * 6;
  }

  rideAt(x, y, phase) {
    this.ridePose = { x, y, phase };
  }

  leaveRide() {
    this.ridePose = null;
  }

  update(dt) {
    this.time += dt;
    this.blinkTimer -= dt;
    if (this.blinkTimer <= 0 && this.blinking <= 0) {
      this.blinking = 0.16;
      this.blinkTimer = 4 + Math.random() * 3;
    }
    if (this.blinking > 0) this.blinking = Math.max(0, this.blinking - dt);
    this.waveTimer -= dt;
    if (this.waveTimer <= 0 && this.waving <= 0) {
      this.waving = 1.25;
      this.waveTimer = 8 + Math.random() * 7;
    }
    if (this.waving > 0) this.waving = Math.max(0, this.waving - dt);
  }

  draw(ctx, now, layout) {
    let image = this.images.get(this.mood);
    if (this.blinking > 0 && this.mood === "happy")
      image = this.images.get("laugh");
    if (!image?.complete || !image.naturalWidth) image = this.fallback;
    if (!image?.complete || !image.naturalWidth) return;

    const { x, y } = this.ridePose || layout.phoebe;
    const bob = this.ridePose
      ? Math.sin(now * (this.ridePose.phase === "fall" ? 8 : 2.4)) * 3
      : Math.sin(now * 1.1) * 2.7;
    const wave =
      this.waving > 0 ? Math.sin((1.25 - this.waving) * 12) * 0.035 : 0;
    const rideTilt = this.ridePose
      ? Math.sin(now * 2.2) * 0.055 + (this.ridePose.phase === "fall" ? 0.11 : 0)
      : 0;
    const tilt =
      Math.sin(now * 0.46) * 0.012 +
      this.lookX * 0.022 +
      this.lookY * 0.006 +
      wave +
      rideTilt;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.rotate(tilt);
    ctx.drawImage(image, -110, -122, 220, 244);
    ctx.restore();
  }
}
