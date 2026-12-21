function tintColor(hex, state) {
  if (state === "full") return hex;
  const target = state === "starving" ? "#203048" : "#77869a";
  const amount = state === "starving" ? 0.72 : 0.38;
  const sourceValue = Number.parseInt(hex.slice(1), 16);
  const targetValue = Number.parseInt(target.slice(1), 16);
  const channel = (shift) => {
    const source = (sourceValue >> shift) & 255;
    const destination = (targetValue >> shift) & 255;
    return Math.round(source + (destination - source) * amount);
  };
  return `rgb(${channel(16)}, ${channel(8)}, ${channel(0)})`;
}

export class Fish {
  constructor(id, x, y, color, accent, size = 1, initialState = "hungry") {
    this.id = id;
    this.x = x;
    this.y = y;
    this.homeX = x;
    this.homeY = y;
    this.color = color;
    this.accent = accent;
    this.size = size;
    this.phase = Math.random() * Math.PI * 2;
    this.state = initialState;
    this.appetite = initialState;
    this.stateTime = 0;
    this.target = null;
    this.vx = 0;
    this.vy = 0;
    this.cheerTime = 0;
  }

  feed(food) {
    if (this.state !== "hungry" && this.state !== "starving") return false;
    this.appetite = this.state;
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
    this.state = this.appetite;
    this.stateTime = 0;
  }

  celebrate() {
    this.cheerTime = 1.35;
  }

  update(dt, now, bounds) {
    const hurry = this.state === "starving" || this.appetite === "starving";
    this.phase += dt * (this.state === "full" ? 1.3 : hurry ? 3.4 : 2.1);
    this.stateTime += dt;
    this.cheerTime = Math.max(0, this.cheerTime - dt);

    if (this.state === "dying") {
      this.y += dt * 24;
      return this.stateTime >= 1.1 ? "gone" : null;
    }

    if (this.state === "full" && this.stateTime > 13) {
      this.state = "hungry";
      this.appetite = "hungry";
      this.stateTime = 0;
    } else if (this.state === "hungry" && this.stateTime > 12) {
      this.state = "starving";
      this.appetite = "starving";
      this.stateTime = 0;
    }
    if (this.state === "starving" && this.stateTime >= 18) {
      this.state = "dying";
      this.stateTime = 0;
      this.target = null;
      return "died";
    }

    let targetX = this.homeX + Math.sin(now * 0.43 + this.id) * (hurry ? 58 : 35);
    let targetY = this.homeY + Math.sin(now * 0.72 + this.phase) * (hurry ? 18 : 11);
    let speed = this.state === "full" ? 21 : this.state === "starving" ? 58 : 30;

    if (this.state === "approach" && this.target) {
      targetX = this.target.x;
      targetY = this.target.y;
      speed = this.appetite === "starving" ? 218 : 124;
      if (Math.hypot(targetX - this.x, targetY - this.y) < 24) {
        this.state = "eating";
        this.stateTime = 0;
      }
    } else if (this.state === "eating" && this.stateTime >= 0.72) {
      this.state = "full";
      this.appetite = "full";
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
    }

    const dx = targetX - this.x;
    const dy = targetY - this.y;
    const distance = Math.hypot(dx, dy) || 1;
    const step = Math.min(distance, speed * dt);
    this.vx = (dx / distance) * step;
    this.vy = (dy / distance) * step;
    this.x += this.vx;
    this.y += this.vy;
    const horizontalPad = 38 * this.size;
    const verticalPad = 42 * this.size;
    this.x = Math.max(
      bounds.left + horizontalPad,
      Math.min(bounds.right - horizontalPad, this.x),
    );
    this.y = Math.max(
      bounds.top + verticalPad,
      Math.min(bounds.bottom - verticalPad, this.y),
    );
    return null;
  }

  draw(ctx, now) {
    const bob = Math.sin(this.phase) * 3;
    const facing = this.vx < -0.2 ? -1 : 1;
    const eating = this.state === "eating";
    const colorState =
      this.state === "approach" || this.state === "eating"
        ? this.appetite
        : this.state === "dying"
          ? "starving"
          : this.state;
    const bodyColor = tintColor(this.color, colorState);
    const finColor = tintColor(this.accent, colorState);
    const deathProgress =
      this.state === "dying" ? Math.min(1, this.stateTime / 1.1) : 0;
    const deathAlpha = 1 - deathProgress;
    const mouth = eating
      ? 0.8
      : 0.18 + Math.max(0, Math.sin(this.phase * 0.6)) * 0.18;
    ctx.save();
    ctx.globalAlpha = deathAlpha;
    ctx.translate(this.x, this.y + bob + deathProgress * 22);
    if (this.state === "dying") ctx.rotate(deathProgress * 0.8);
    else if (this.cheerTime > 0)
      ctx.rotate(Math.sin(now * 13 + this.id) * 0.16);
    ctx.scale(facing * this.size, this.size);

    const tailWag = Math.sin(this.phase * 1.5) * 6;
    ctx.fillStyle = finColor;
    ctx.beginPath();
    ctx.moveTo(-25, 0);
    ctx.lineTo(-43, -13 + tailWag);
    ctx.quadraticCurveTo(-39, 0, -43, 13 + tailWag);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = bodyColor;
    ctx.beginPath();
    ctx.ellipse(0, 0, 31, 21, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = finColor;
    ctx.beginPath();
    ctx.moveTo(-3, -16);
    ctx.quadraticCurveTo(5, -29, 14, -17);
    ctx.quadraticCurveTo(8, -11, -3, -16);
    ctx.fill();
    ctx.globalAlpha = deathAlpha * 0.62;
    ctx.beginPath();
    ctx.ellipse(1, 14, 13, 4, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = deathAlpha;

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
    ctx.globalAlpha = deathAlpha * 0.68;
    ctx.beginPath();
    ctx.ellipse(14, 5, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = deathAlpha;

    ctx.strokeStyle = "#385267";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(27, 4, 2.2 + mouth * 2.8, 1.7 + mouth * 3, 0, 0, Math.PI * 2);
    ctx.stroke();
    if (this.cheerTime > 0) {
      const sparkleAlpha = Math.min(1, this.cheerTime / 0.45);
      ctx.globalAlpha = deathAlpha * sparkleAlpha;
      ctx.fillStyle = "#fff1a7";
      ctx.font = "12px sans-serif";
      ctx.fillText("✦", -14, -27 - Math.sin(now * 10 + this.id) * 3);
      ctx.fillText("✦", 34, 21 + Math.sin(now * 9 + this.id) * 3);
    }
    ctx.restore();
  }
}

export const FISH_POPULATION = 20;
const FISH_PALETTES = [
  ["#ff9e9d", "#ef768b"],
  ["#ffc26e", "#f3a14f"],
  ["#a68be9", "#806acb"],
  ["#72d0bd", "#4db3a7"],
  ["#76bdf0", "#5c98d5"],
];

export function createFish(layout, index, initialState = "hungry") {
  const { cx, cy, rx, ry } = layout.water;
  const columns = 5;
  const rows = Math.ceil(FISH_POPULATION / columns);
  const column = index % columns;
  const row = Math.floor(index / columns);
  const x = cx - rx * 0.66 + (column / (columns - 1)) * rx * 1.32;
  const y = cy - ry * 0.6 + (row / (rows - 1)) * ry * 1.2;
  const [color, accent] = FISH_PALETTES[index % FISH_PALETTES.length];
  const size = 0.9 + (index % 3) * 0.08;
  return new Fish(index, x, y, color, accent, size, initialState);
}

export function createFishSchool(layout) {
  return Array.from({ length: FISH_POPULATION }, (_, index) => {
    const initialState =
      index % 5 === 0 ? "full" : index % 5 < 3 ? "hungry" : "starving";
    return createFish(layout, index, initialState);
  });
}
