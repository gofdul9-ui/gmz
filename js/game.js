import { Balloon } from "./balloon.js";
import { BalloonAudio } from "./audio.js";
import { Interaction } from "./interaction.js";
import { pushAlongSwipe, resolveBalloonCollisions } from "./physics.js";
import { Phoebe } from "./phoebe.js";
import { drawGarden } from "./scene.js";

const canvas = document.querySelector("#garden");
const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
const screenStatus = document.querySelector("#screen-status");
const audio = new BalloonAudio();
const phoebe = new Phoebe();
const balloons = [];
const particles = [];
const wind = [];
const butterflies = [
  { x: 286, y: 250, speed: 11, phase: 0.6, color: "#f5a3c0" },
  { x: 365, y: 352, speed: 8, phase: 3.1, color: "#a88ee5" },
];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const MAX_BALLOONS = 10;
const BURST_COLORS = ["#fff1a7", "#ffb4cd", "#a8e5cf", "#b5c1ff", "#ffd18a"];

let width = window.innerWidth;
let height = window.innerHeight;
let pixelRatio = 1;
let scale = 1;
let offsetX = 0;
let layout;
let nextId = 0;
let started = false;
let time = 0;
let lastFrame = 0;
let moodUntil = 0;
let lastWindSound = 0;
let lastGroupVoice = 0;
let lastBumpSound = 0;
let lastMovedCount = 0;

function makeLayout(worldHeight) {
  return {
    width: 432,
    height: worldHeight,
    bounds: { left: 20, right: 412, top: 68, bottom: worldHeight - 225 },
    phoebe: { x: 88, y: worldHeight - 112 },
  };
}

function resize() {
  const oldLayout = layout;
  width = Math.max(1, window.innerWidth);
  height = Math.max(1, window.innerHeight);
  pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  if (width < height) {
    scale = width / 432;
    offsetX = 0;
    layout = makeLayout(height / scale);
  } else {
    scale = Math.min(width / 432, height / 768);
    offsetX = (width - 432 * scale) / 2;
    layout = makeLayout(768);
  }

  if (oldLayout) {
    const ratio = layout.height / oldLayout.height;
    [...balloons, ...particles, ...wind, ...butterflies].forEach((item) => {
      item.y *= ratio;
      if (item.vy) item.vy *= ratio;
    });
  }
}

function stagePoint(x, y) {
  return { x: (x - offsetX) / scale, y: y / scale };
}

function randomKind() {
  const roll = Math.random();
  if (roll < 0.03) return "star";
  if (roll < 0.06) return "heart";
  if (roll < 0.09) return "rainbow";
  if (roll < 0.12) return "bubble";
  return "plain";
}

function spawnBalloon(point, kind = randomKind()) {
  if (balloons.length >= MAX_BALLOONS) {
    const oldest = balloons.findIndex((balloon) => !balloon.popped);
    balloons.splice(oldest >= 0 ? oldest : 0, 1);
  }
  const x = Math.max(
    layout.bounds.left + 30,
    Math.min(layout.bounds.right - 30, point.x),
  );
  const y = Math.max(
    layout.bounds.top + 34,
    Math.min(layout.bounds.bottom - 8, point.y),
  );
  const balloon = new Balloon(nextId++, x, y, kind);
  balloons.push(balloon);
  return balloon;
}

function addParticle(x, y, kind, color, size, vx, vy, life = 0.75) {
  particles.push({
    x,
    y,
    kind,
    color,
    size,
    vx,
    vy,
    age: 0,
    life,
    rotation: Math.random() * Math.PI * 2,
    spin: (Math.random() - 0.5) * 4,
  });
  if (particles.length > 100) particles.shift();
}

function popEffects(balloon) {
  const particleKind =
    balloon.kind === "heart"
      ? "heart"
      : balloon.kind === "bubble"
        ? "bubble"
        : "star";
  const colors =
    balloon.kind === "rainbow"
      ? ["#ff8194", "#ffbd62", "#ffe681", "#86d69c", "#72c9ee", "#aa90e8"]
      : BURST_COLORS;
  const count = balloon.kind === "bubble" ? 10 : 13;
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.2;
    const speed = 22 + Math.random() * 48;
    addParticle(
      balloon.x,
      balloon.y,
      particleKind,
      colors[i % colors.length],
      3.2 + Math.random() * 4.5,
      Math.cos(angle) * speed,
      Math.sin(angle) * speed - 12,
      0.62 + Math.random() * 0.34,
    );
  }
  const effect = {
    plain: "pop",
    star: "sparkle",
    heart: "heart",
    rainbow: "rainbow",
    bubble: "bubble",
  }[balloon.kind];
  audio.playSfx("boing");
  audio.playSfx("pop");
  if (balloon.kind !== "plain")
    window.setTimeout(() => audio.playSfx(effect), 120);
  audio.playPhoebe();
  phoebe.setMood(balloon.kind === "heart" ? "love" : "laugh");
  phoebe.wave();
  phoebe.lookAt(balloon.x, balloon.y, layout);
  moodUntil = time + 1.8;
  screenStatus.textContent =
    balloon.kind === "plain"
      ? "Balon meletus dengan lembut."
      : `Balon ${balloon.kind} berkilau.`;
}

function beginAudio() {
  if (started) return;
  started = true;
  audio.unlock();
  audio.playPhoebe({ force: true });
  screenStatus.textContent = "Phoebe bermain bersama balon.";
}

function onTap(screenX, screenY) {
  beginAudio();
  const point = stagePoint(screenX, screenY);
  let nearest = null;
  let nearestDistance = Infinity;
  for (const balloon of balloons) {
    if (balloon.popped) continue;
    const distance = Math.hypot(point.x - balloon.x, point.y - balloon.y);
    if (distance < balloon.radius + 24 && distance < nearestDistance) {
      nearest = balloon;
      nearestDistance = distance;
    }
  }

  if (nearest && nearest.pop()) {
    popEffects(nearest);
    return;
  }

  const balloon = spawnBalloon(point);
  audio.playSfx("appear");
  audio.playSfx("whoosh");
  phoebe.setMood("curious");
  phoebe.lookAt(balloon.x, balloon.y, layout);
  moodUntil = time + 1.25;
}

function onSwipe(screenX, screenY, dx, dy) {
  beginAudio();
  const point = stagePoint(screenX, screenY);
  const worldDX = dx / scale;
  const worldDY = dy / scale;
  pushAlongSwipe(balloons, point.x, point.y, worldDX, worldDY);
  lastMovedCount = balloons.filter(
    (balloon) =>
      !balloon.popped &&
      Math.hypot(balloon.x - point.x, balloon.y - point.y) < 160,
  ).length;
  wind.push({
    x: point.x,
    y: point.y,
    vx: worldDX * 0.35,
    vy: worldDY * 0.35,
    age: 0,
    life: 0.4 + Math.random() * 0.25,
  });
  if (wind.length > 48) wind.shift();
  phoebe.setMood("curious");
  phoebe.lookAt(point.x, point.y, layout);
  moodUntil = time + 1.2;

  const now = performance.now();
  if (now - lastWindSound > 310) {
    audio.playSfx("wind");
    lastWindSound = now;
  }
  if (lastMovedCount >= 4 && now - lastGroupVoice > 9500) {
    audio.playPhoebe();
    lastGroupVoice = now;
  }
}

new Interaction(canvas, { onTap, onSwipe });
window.addEventListener("resize", resize, { passive: true });
window.addEventListener("orientationchange", resize, { passive: true });
resize();

// A small, calm handful of balloons is already floating when the page opens.
[
  [218, layout.height * 0.39, "star"],
  [306, layout.height * 0.32, "plain"],
  [359, layout.height * 0.48, "plain"],
  [250, layout.height * 0.55, "plain"],
  [329, layout.height * 0.61, "plain"],
].forEach(([x, y, kind]) => spawnBalloon({ x, y }, kind));

function update(dt) {
  time += dt;
  for (let i = balloons.length - 1; i >= 0; i -= 1) {
    if (balloons[i].update(dt, time, layout.bounds)) balloons.splice(i, 1);
  }
  const contacts = resolveBalloonCollisions(balloons, layout.bounds);
  if (contacts > 0 && time - lastBumpSound > 2.1) {
    audio.playSfx("bounce");
    lastBumpSound = time;
  }

  for (const particle of particles) {
    particle.age += dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vy += 42 * dt;
    particle.vx *= Math.exp(-dt * 0.9);
  }
  for (const puff of wind) {
    puff.age += dt;
    puff.x += puff.vx * dt;
    puff.y += puff.vy * dt;
    puff.vx *= Math.exp(-dt * 1.7);
    puff.vy *= Math.exp(-dt * 1.7);
  }
  for (const bug of butterflies) {
    bug.x += Math.sin(time * 0.72 + bug.phase) * bug.speed * dt;
    bug.y += Math.cos(time * 0.9 + bug.phase) * 5 * dt;
    if (bug.x > 448) bug.x = -16;
    if (bug.x < -18) bug.x = 446;
  }
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    if (particles[i].age >= particles[i].life) particles.splice(i, 1);
  }
  for (let i = wind.length - 1; i >= 0; i -= 1) {
    if (wind[i].age >= wind[i].life) wind.splice(i, 1);
  }

  if (time > moodUntil) {
    const balloonNearby = balloons.some(
      (balloon) => !balloon.popped && balloon.x < 265,
    );
    phoebe.setMood(balloonNearby && time > 5 ? "curious" : "happy");
  }
  phoebe.update(dt);
}

function render(now) {
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.fillStyle = "#d9f2ff";
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(offsetX, 0);
  ctx.scale(scale, scale);
  drawGarden(ctx, now, layout, balloons, particles, wind, butterflies, phoebe);
  ctx.restore();
}

function frame(timestamp) {
  if (!lastFrame) lastFrame = timestamp;
  const frameDelta = Math.min((timestamp - lastFrame) / 1000, 0.04);
  const dt = frameDelta * (reducedMotion ? 0.66 : 1);
  lastFrame = timestamp;
  update(dt);
  render(time);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
