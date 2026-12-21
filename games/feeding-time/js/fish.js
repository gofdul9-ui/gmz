export class Fish {
  constructor(id, x, y, color, accent, size = 1) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.homeX = x;
    this.homeY = y;
    this.color = color;
    this.accent = accent;
    this.size = size;
    this.phase = Math.random() * Math.PI * 2;
    this.state = "hungry";
    this.stateTime = 0;
    this.target = null;
    this.nextWander = 0;
    this.vx = 0;
    this.vy = 0;
    this.cheerTime = 0;
  }

  feed(food) {
    if (this.state !== "hungry") return false;
    this.state = "approach";
    this.target = food;
    this.stateTime = 0;
    return true;
  }

  followWater(dx, dy, bounds) {
    if (this.state === "approach" || this.state === "eating") return;
    const impulse = 0.28;
    this.x = Math.max(
      bounds.left + 38,
      Math.min(bounds.right - 38, this.x + dx * impulse),
    );
    this.y = Math.max(
      bounds.top + 42,
      Math.min(bounds.bottom - 48, this.y + dy * impulse),
    );
    this.homeX = this.x;
    this.homeY = this.y;
    this.vx = dx;
    this.vy = dy;
  }

  cancelTarget(food) {
    if (this.target !== food) return;
    this.target = null;
    this.state = "hungry";
    this.stateTime = 0;
  }

  celebrate() {
    this.cheerTime = 1.35;
  }

  update(dt, now, bounds) {
    this.phase += dt * (this.state === "full" ? 1.3 : 2.1);
    this.stateTime += dt;
    this.cheerTime = Math.max(0, this.cheerTime - dt);
    let targetX = this.homeX + Math.sin(now * 0.43 + this.id) * 35;
    let targetY = this.homeY + Math.sin(now * 0.72 + this.phase) * 11;
    let speed = this.state === "full" ? 26 : 34;

    if (this.state === "approach" && this.target) {
      targetX = this.target.x;
      targetY = this.target.y;
      speed = 106;
      if (Math.hypot(targetX - this.x, targetY - this.y) < 24) {
        this.state = "eating";
        this.stateTime = 0;
      }
    } else if (this.state === "eating" && this.stateTime >= 0.72) {
      this.state = "full";
      this.stateTime = 0;
      this.target = null;
      return "ate";
    } else if (this.state === "eating") {
      targetX = this.x;
      targetY = this.y;
      speed = 0;
    } else if (this.state === "full") {
      targetX = this.homeX + (this.id % 2 ? 70 : -55);
      targetY = this.homeY + Math.sin(now * 0.3 + this.id) * 20;
      if (this.stateTime > 5.4) {
        this.state = "hungry";
        this.stateTime = 0;
        this.x = Math.max(
          bounds.left + 44,
          Math.min(bounds.right - 44, this.x),
        );
        this.homeX = this.x;
      }
    }

    const dx = targetX - this.x;
    const dy = targetY - this.y;
    const distance = Math.hypot(dx, dy) || 1;
    const step = Math.min(distance, speed * dt);
    this.vx = (dx / distance) * step;
    this.vy = (dy / distance) * step;
    this.x += this.vx;
    this.y += this.vy;
    this.x = Math.max(bounds.left + 36, Math.min(bounds.right - 36, this.x));
    this.y = Math.max(bounds.top + 42, Math.min(bounds.bottom - 48, this.y));
    return null;
  }

  draw(ctx, now) {
    const bob = Math.sin(this.phase) * 3;
    const facing = this.vx < -0.2 ? -1 : 1;
    const eating = this.state === "eating";
    const mouth = eating
      ? 0.8
      : 0.18 + Math.max(0, Math.sin(this.phase * 0.6)) * 0.18;
    ctx.save();
    ctx.translate(this.x, this.y + bob);
    if (this.cheerTime > 0) ctx.rotate(Math.sin(now * 13 + this.id) * 0.16);
    ctx.scale(facing * this.size, this.size);

    // Tail and fins sway gently while the rounded body stays easy to read.
    const tailWag = Math.sin(this.phase * 1.5) * 6;
    ctx.fillStyle = this.accent;
    ctx.beginPath();
    ctx.moveTo(-25, 0);
    ctx.lineTo(-43, -13 + tailWag);
    ctx.quadraticCurveTo(-39, 0, -43, 13 + tailWag);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, 31, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = this.accent;
    ctx.beginPath();
    ctx.moveTo(-3, -16);
    ctx.quadraticCurveTo(5, -29, 14, -17);
    ctx.quadraticCurveTo(8, -11, -3, -16);
    ctx.fill();
    ctx.globalAlpha = 0.62;
    ctx.beginPath();
    ctx.ellipse(1, 14, 13, 4, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Soft cheek and eye highlights make the fish expressive without sharp flashes.
    ctx.fillStyle = "rgba(255,255,255,.55)";
    ctx.beginPath();
    ctx.ellipse(8, -8, 10, 4, -0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff4ec";
    ctx.beginPath();
    ctx.arc(17, -5, 5.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#344a62";
    ctx.beginPath();
    ctx.arc(19, -5, 2.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#f48e9c";
    ctx.globalAlpha = 0.68;
    ctx.beginPath();
    ctx.ellipse(14, 5, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.strokeStyle = "#385267";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(27, 4, 2.2 + mouth * 2.8, 1.7 + mouth * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (this.cheerTime > 0) {
      const sparkleAlpha = Math.min(1, this.cheerTime / 0.45);
      ctx.globalAlpha = sparkleAlpha;
      ctx.fillStyle = "#fff1a7";
      ctx.font = "12px sans-serif";
      ctx.fillText("✦", -14, -27 - Math.sin(now * 10 + this.id) * 3);
      ctx.fillText("✦", 34, 21 + Math.sin(now * 9 + this.id) * 3);
    }
    ctx.restore();
  }
}
