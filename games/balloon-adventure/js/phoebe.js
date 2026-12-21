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
    this.surpriseTime = 0;
  }

  setMood(mood) {
    if (mood in EXPRESSION_FILES) this.mood = mood;
  }

  surprise() {
    this.surpriseTime = 1.15;
    this.setMood("surprised");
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
    this.surpriseTime = Math.max(0, this.surpriseTime - dt);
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
    const surprised = this.surpriseTime > 0;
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
      rideTilt +
      (surprised ? Math.sin(now * 10) * 0.03 : 0);
    const emphasis = surprised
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
      ctx.arc(0, -14, 121 * pulse, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.rotate(tilt);
    ctx.scale(emphasis, emphasis);
    ctx.drawImage(image, -136, -150, 272, 300);
    if (surprised) {
      ctx.font = "bold 30px ui-rounded, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff5b8";
      ctx.strokeStyle = "#ee9f7f";
      ctx.lineWidth = 4;
      ctx.strokeText("!", 103, -113);
      ctx.fillText("!", 103, -113);
    }
    ctx.restore();
  }
}
