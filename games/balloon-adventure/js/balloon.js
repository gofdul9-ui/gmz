const RAINBOW = [
  "#ff858f",
  "#ffbe62",
  "#ffe37b",
  "#89d89d",
  "#78cfee",
  "#a78ce8",
];

function drawStar(ctx, x, y, radius, points = 5) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i += 1) {
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    const r = i % 2 ? radius * 0.45 : radius;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function drawHeart(ctx, x, y, size) {
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.38);
  ctx.bezierCurveTo(
    x - size * 1.1,
    y - size * 0.1,
    x - size * 0.58,
    y - size * 1.05,
    x,
    y - size * 0.52,
  );
  ctx.bezierCurveTo(
    x + size * 0.58,
    y - size * 1.05,
    x + size * 1.1,
    y - size * 0.1,
    x,
    y + size * 0.38,
  );
  ctx.closePath();
}

export class Balloon {
  constructor(
    id,
    x,
    y,
    kind = "plain",
    colorIndex = Math.floor(Math.random() * RAINBOW.length),
  ) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.kind = kind;
    this.colorIndex = colorIndex % RAINBOW.length;
    this.color =
      kind === "rainbow"
        ? null
        : kind === "bomb"
          ? "#827bb8"
          : RAINBOW[this.colorIndex];
    this.radius = 30 + Math.random() * 10;
    this.vx = (Math.random() - 0.5) * 11;
    this.vy = -18 - Math.random() * 8;
    this.lift = 18 + Math.random() * 9;
    this.age = 0;
    this.phase = Math.random() * Math.PI * 2;
    this.popAge = 0;
    this.popped = false;
    this.spawnScale = 0.08;
    this.stringSeed = Math.random() * 10;
  }

  pop() {
    if (this.popped) return false;
    this.popped = true;
    this.popAge = 0;
    return true;
  }

  update(dt, time, bounds, speedScale = 1) {
    this.age += dt;
    this.phase += dt * (1.4 + (speedScale - 1) * 0.5);
    this.spawnScale = Math.min(1, this.spawnScale + dt * 2.7);
    if (this.popped) {
      this.popAge += dt;
      return this.popAge > 0.34;
    }

    const breeze =
      Math.sin(time * (0.42 + speedScale * 0.08) + this.stringSeed) *
      (5 + speedScale * 2);
    this.vx += (breeze - this.vx * 0.9) * dt * speedScale;
    this.vy +=
      (-this.lift * speedScale - this.vy) *
      Math.min(1, dt * 1.25 * speedScale);
    this.x += this.vx * dt * speedScale;
    this.y += this.vy * dt * speedScale;
    if (this.x < bounds.left + this.radius) {
      this.x = bounds.left + this.radius;
      this.vx = Math.abs(this.vx) * 0.42;
    } else if (this.x > bounds.right - this.radius) {
      this.x = bounds.right - this.radius;
      this.vx = -Math.abs(this.vx) * 0.42;
    }
    if (this.y > bounds.bottom - this.radius) {
      this.y = bounds.bottom - this.radius;
      this.vy = -Math.max(this.lift * 0.65, Math.abs(this.vy) * 0.45);
    }
    return this.y < bounds.top - this.radius - 70;
  }

  draw(ctx, time) {
    if (this.popped) {
      const progress = Math.min(1, this.popAge / 0.34);
      const radius = this.radius * (0.35 + progress * 1.25);
      ctx.save();
      ctx.globalAlpha = (1 - progress) * 0.38;
      ctx.fillStyle =
        this.kind === "rainbow" ? "#ffe7a1" : this.color || "#ffffff";
      ctx.beginPath();
      ctx.arc(this.x, this.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const wobble = Math.sin(this.phase) * 1.7;
    const scale = this.spawnScale * (1 + Math.sin(this.phase * 1.15) * 0.018);
    const stringWave =
      Math.sin(time * 1.9 + this.stringSeed) * 8 + this.vx * 0.16;
    ctx.save();
    ctx.translate(this.x, this.y + wobble);
    ctx.scale(scale, scale);
    ctx.rotate(Math.sin(this.phase * 0.65) * 0.035 + this.vx * 0.0015);

    // The string trails softly under a small latex knot.
    ctx.strokeStyle = "rgba(88,119,152,.56)";
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(0, this.radius + 3);
    ctx.bezierCurveTo(
      stringWave,
      this.radius + 22,
      -stringWave,
      this.radius + 37,
      stringWave * 0.38,
      this.radius + 58,
    );
    ctx.stroke();
    ctx.fillStyle = this.color || "#a48de8";
    ctx.beginPath();
    ctx.moveTo(-4, this.radius - 1);
    ctx.lineTo(4, this.radius - 1);
    ctx.lineTo(0, this.radius + 7);
    ctx.closePath();
    ctx.fill();

    const balloonFill = ctx.createLinearGradient(
      -this.radius,
      -this.radius * 0.5,
      this.radius,
      this.radius * 0.5,
    );
    if (this.kind === "rainbow") {
      RAINBOW.forEach((color, index) =>
        balloonFill.addColorStop(index / (RAINBOW.length - 1), color),
      );
    } else if (this.kind === "bubble") {
      balloonFill.addColorStop(0, "rgba(255,255,255,.67)");
      balloonFill.addColorStop(0.44, "rgba(171,233,255,.29)");
      balloonFill.addColorStop(1, "rgba(215,190,255,.47)");
    } else if (this.kind === "bomb") {
      balloonFill.addColorStop(0, "#65718b");
      balloonFill.addColorStop(0.48, "#303b55");
      balloonFill.addColorStop(1, "#151e31");
    } else {
      balloonFill.addColorStop(0, this.#lighten(this.color, 34));
      balloonFill.addColorStop(0.48, this.color);
      balloonFill.addColorStop(1, this.#lighten(this.color, -15));
    }
    ctx.fillStyle = balloonFill;
    ctx.beginPath();
    if (this.kind === "bomb") {
      ctx.arc(0, 0, this.radius * 0.92, 0, Math.PI * 2);
    } else {
      ctx.ellipse(
        0,
        0,
        this.radius * 0.86,
        this.radius * 1.12,
        -0.06,
        0,
        Math.PI * 2,
      );
    }
    ctx.fill();
    ctx.strokeStyle =
      this.kind === "bomb"
        ? "#ffe37b"
        : this.kind === "bubble"
          ? "rgba(255,255,255,.88)"
          : "rgba(255,255,255,.5)";
    ctx.lineWidth = this.kind === "bomb" ? 3 : this.kind === "bubble" ? 2.1 : 1;
    ctx.stroke();

    // Soft reflected light, never a sharp flash.
    ctx.fillStyle = "rgba(255,255,255,.68)";
    ctx.beginPath();
    ctx.ellipse(
      -this.radius * 0.31,
      -this.radius * 0.39,
      this.radius * 0.12,
      this.radius * 0.24,
      -0.42,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = "#fff";
    ctx.beginPath();
    ctx.ellipse(
      this.radius * 0.22,
      -this.radius * 0.52,
      this.radius * 0.055,
      this.radius * 0.09,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.globalAlpha = 1;

    if (this.kind === "star") {
      ctx.fillStyle = "#fff4bf";
      drawStar(ctx, 0, 1, this.radius * 0.29);
      ctx.fill();
    } else if (this.kind === "heart") {
      ctx.fillStyle = "rgba(255,245,250,.82)";
      drawHeart(ctx, 0, 2, this.radius * 0.3);
      ctx.fill();
    } else if (this.kind === "bubble") {
      ctx.strokeStyle = "rgba(255,255,255,.82)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(this.radius * 0.18, 2, this.radius * 0.31, 0.3, 2.3);
      ctx.stroke();
    } else if (this.kind === "bomb") {
      ctx.strokeStyle = "#e0a15b";
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-5, -this.radius * 0.82);
      ctx.quadraticCurveTo(-13, -this.radius - 8, -7, -this.radius - 14);
      ctx.stroke();
      ctx.fillStyle = "#ff704d";
      ctx.beginPath();
      ctx.arc(-7, -this.radius - 13, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffe37b";
      drawStar(ctx, -7, -this.radius - 13, 3.2);
      ctx.fill();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `900 ${Math.max(11, this.radius * 0.43)}px system-ui, sans-serif`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#101727";
      ctx.strokeText("BOM!", 0, 2);
      ctx.fillStyle = "#ffe37b";
      ctx.fillText("BOM!", 0, 2);
    }
    ctx.restore();
  }

  #lighten(hex, amount) {
    const value = Number.parseInt(hex.slice(1), 16);
    const r = Math.max(0, Math.min(255, (value >> 16) + amount));
    const g = Math.max(0, Math.min(255, ((value >> 8) & 255) + amount));
    const b = Math.max(0, Math.min(255, (value & 255) + amount));
    return `rgb(${r},${g},${b})`;
  }
}
