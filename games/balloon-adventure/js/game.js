import { Balloon } from "./balloon.js";
import { BalloonAudio } from "./audio.js";
import { Interaction } from "./interaction.js";
import { pushAlongSwipe, resolveBalloonCollisions } from "./physics.js";
import { Phoebe } from "./phoebe.js";
import { drawGarden } from "./scene.js";

const canvas = document.querySelector("#garden");
const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
const screenStatus = document.querySelector("#screen-status");
const questProgress = document.querySelector("#quest-progress");
const questGoal = document.querySelector("#quest-goal");
const soundToggle = document.querySelector("[data-game-sound]");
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
const MAX_BALLOONS = 40;
const TARGET_BALLOONS = 36;
const INITIAL_BALLOONS = 30;
const AUTO_SPAWN_INTERVAL = 0.82;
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
let poppedCount = 0;
let balloonSpawnCount = 0;
let spawnAccumulator = 0;
let bombDarken = 0;
let bombDarkenPhase = 0;
let bombDarkenPause = 0;
let starProgress = 0;
let starGoal = 3;
let lastRideAt = -Infinity;
let rideAnimation = null;

function makeLayout(worldHeight, worldWidth = 432) {
  return {
    width: worldWidth,
    height: worldHeight,
    bounds: {
      left: 20,
      right: worldWidth - 20,
      top: 68,
      bottom: worldHeight - 225,
    },
    phoebe: { x: Math.max(136, worldWidth * 0.16), y: worldHeight - 155 },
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
    layout = makeLayout(height / scale, 432);
  } else {
    scale = height / 768;
    offsetX = 0;
    layout = makeLayout(768, width / scale);
  }

  if (oldLayout) {
    const ratioX = layout.width / oldLayout.width;
    const ratioY = layout.height / oldLayout.height;
    [...balloons, ...particles, ...wind, ...butterflies].forEach((item) => {
      item.x *= ratioX;
      item.y *= ratioY;
      if (item.vx) item.vx *= ratioX;
      if (item.vy) item.vy *= ratioY;
    });
    if (rideAnimation) {
      rideAnimation.baseX *= ratioX;
      rideAnimation.x *= ratioX;
      rideAnimation.baseY *= ratioY;
      rideAnimation.y *= ratioY;
      if (rideAnimation.balloon) {
        rideAnimation.balloon.x *= ratioX;
        rideAnimation.balloon.y *= ratioY;
      }
    }
  } else {
    butterflies[0].x = layout.width * 0.66;
    butterflies[1].x = layout.width * 0.84;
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
  const starIsWaiting = balloons.some(
    (balloon) => balloon.kind === "star" && !balloon.popped,
  );
  if (starProgress < starGoal && !starIsWaiting) kind = "star";
  else if (balloonSpawnCount > 0 && balloonSpawnCount % 9 === 0)
    kind = "bomb";
  balloonSpawnCount += 1;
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

function spawnAutomaticBalloon() {
  const activeCount = balloons.reduce(
    (count, balloon) => count + (balloon.popped ? 0 : 1),
    0,
  );
  if (activeCount >= TARGET_BALLOONS) return;
  const spawnWidth = Math.max(
    1,
    layout.bounds.right - layout.bounds.left - 64,
  );
  const x = layout.bounds.left + 32 + Math.random() * spawnWidth;
  const y = layout.bounds.bottom - 16 - Math.random() * 62;
  spawnBalloon({ x, y });
}

function startBombEffect() {
  bombDarkenPhase = 1;
  bombDarkenPause = 0;
}

function updateBombEffect(dt) {
  if (bombDarkenPhase === 1) {
    const maxDarken = reducedMotion ? 0.32 : 0.56;
    bombDarken = Math.min(maxDarken, bombDarken + dt * 2.2);
    if (bombDarken >= maxDarken) {
      bombDarkenPhase = 2;
      bombDarkenPause = 0.24;
    }
  } else if (bombDarkenPhase === 2) {
    bombDarkenPause -= dt;
    if (bombDarkenPause <= 0) bombDarkenPhase = 3;
  } else if (bombDarkenPhase === 3) {
    bombDarken = Math.max(0, bombDarken - dt * 0.72);
    if (bombDarken === 0) bombDarkenPhase = 0;
  }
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

function updateQuestProgress() {
  if (!questProgress) return;
  questProgress.textContent = `${starProgress} / ${starGoal} ★`;
  questProgress.setAttribute(
    "aria-label",
    `${starProgress} dari ${starGoal} balon bintang`,
  );
}

function starCelebration() {
  const colors = ["#fff1a7", "#ffb4cd", "#a8e5cf", "#b5c1ff"];
  for (let i = 0; i < 22; i += 1) {
    const angle = (Math.PI * 2 * i) / 22;
    addParticle(
      layout.phoebe.x,
      layout.phoebe.y - 98,
      "star",
      colors[i % colors.length],
      5 + Math.random() * 5,
      Math.cos(angle) * (22 + Math.random() * 34),
      Math.sin(angle) * (24 + Math.random() * 36) - 18,
      0.9 + Math.random() * 0.45,
    );
  }
}

function popEffects(balloon) {
  const particleKind =
    balloon.kind === "heart"
      ? "heart"
      : balloon.kind === "bubble" || balloon.kind === "bomb"
        ? "bubble"
        : "star";
  const colors =
    balloon.kind === "rainbow"
      ? ["#ff8194", "#ffbd62", "#ffe681", "#86d69c", "#72c9ee", "#aa90e8"]
      : balloon.kind === "bomb"
        ? ["#ded6ff", "#fff1a7", "#c6efff", "#f6d4e6"]
        : BURST_COLORS;
  const count = balloon.kind === "bubble" || balloon.kind === "bomb" ? 10 : 13;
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
    bomb: "bubble",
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

function startPhoebeRide(force = false) {
  if (rideAnimation || (!force && time - lastRideAt < 24)) return false;
  lastRideAt = time;
  rideAnimation = {
    elapsed: 0,
    baseX: layout.phoebe.x,
    baseY: layout.phoebe.y,
    x: layout.phoebe.x,
    y: layout.phoebe.y,
    balloon: new Balloon(
      `phoebe-ride-${nextId++}`,
      layout.phoebe.x,
      layout.phoebe.y - 190,
      "rainbow",
    ),
    detached: false,
    impact: false,
  };
  rideAnimation.balloon.radius = 39;
  rideAnimation.balloon.spawnScale = 1;
  rideAnimation.balloon.lift = 0;
  rideAnimation.balloon.vx = 0;
  rideAnimation.balloon.vy = 0;
  phoebe.surprise();
  audio.playSfx("appear");
  audio.playSfx("wind");
  audio.playPhoebe();
  screenStatus.textContent = "Phoebe menangkap pita dan terbang bersama balon!";
  moodUntil = time + 5.3;
  return true;
}

function updatePhoebeRide(dt) {
  if (!rideAnimation) return;
  const ride = rideAnimation;
  ride.elapsed += dt;
  const t = ride.elapsed;
  let lift = 0;
  let phase = "lift";
  let sway = Math.sin(time * 2.8) * 9;

  if (t < 2.2) {
    const progress = t / 2.2;
    lift = 215 * (1 - (1 - progress) ** 2);
  } else if (t < 3.4) {
    phase = "float";
    lift = 215 + Math.sin((t - 2.2) * 2.7) * 8;
  } else if (t < 4.25) {
    phase = "fall";
    const progress = (t - 3.4) / 0.85;
    lift = 215 * (1 - progress * progress);
    sway = Math.sin(time * 9) * 16;
    if (!ride.detached) {
      ride.detached = true;
      ride.balloon.pop();
      audio.playSfx("pop");
      audio.playSfx("whoosh");
    }
  } else {
    phase = ride.impact ? "angry" : "impact";
    lift = 0;
    sway = Math.sin(time * 21) * (ride.impact ? 2 : 7);
    if (!ride.impact) {
      ride.impact = true;
      phoebe.setMood("angry");
      audio.playSfx("boing");
      for (let i = 0; i < 15; i += 1) {
        const angle = (Math.PI * 2 * i) / 15;
        addParticle(
          ride.baseX,
          ride.baseY + 58,
          i % 3 ? "star" : "bubble",
          i % 2 ? "#ffe7a1" : "#c6dfff",
          4 + Math.random() * 5,
          Math.cos(angle) * (18 + Math.random() * 22),
          -16 - Math.random() * 26,
          0.75 + Math.random() * 0.35,
        );
      }
      screenStatus.textContent = "Phoebe mendarat di awan empuk, lalu tertawa lagi!";
    }
    if (t > 5.05) {
      phoebe.setMood("laugh");
      phoebe.wave();
      phoebe.leaveRide();
      rideAnimation = null;
      moodUntil = time + 1.5;
      return;
    }
  }

  ride.x = ride.baseX + sway;
  ride.y = ride.baseY - lift;
  if (ride.balloon) {
    ride.balloon.age += dt;
    ride.balloon.phase += dt * 1.4;
    ride.balloon.x = ride.x;
    ride.balloon.y = ride.y - 190 - (phase === "fall" ? (t - 3.4) * 58 : 0);
    if (ride.balloon.popped) {
      ride.balloon.popAge += dt;
      if (ride.balloon.popAge > 0.34) ride.balloon = null;
    }
  }
  phoebe.rideAt(ride.x, ride.y, phase);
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
  if (questGoal) questGoal.textContent = "Bantu Phoebe kumpulkan bintang";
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
    poppedCount += 1;
    if (nearest.kind === "star" && starProgress < starGoal) {
      starProgress += 1;
      phoebe.surprise();
      if (starProgress >= starGoal) {
        const finishedGoal = starGoal;
        starGoal = Math.min(5, starGoal + 1);
        starProgress = 0;
        if (questGoal)
          questGoal.textContent = `Hebat! Target baru: ${starGoal} bintang`;
        starCelebration();
        phoebe.wave();
        startPhoebeRide(true);
        screenStatus.textContent = `Hebat! Phoebe menemukan ${finishedGoal} bintang dan terbang merayakannya.`;
      } else {
        screenStatus.textContent = `Phoebe kaget senang! ${starProgress} dari ${starGoal} bintang terkumpul.`;
      }
      updateQuestProgress();
    } else if (nearest.kind === "bomb") {
      phoebe.surprise();
      startBombEffect();
      screenStatus.textContent =
        "Bom meledak dan menggelapkan taman sebentar. Bintangmu tetap aman!";
    } else if (poppedCount % 4 === 0) {
      startPhoebeRide();
    }
    return;
  }

  phoebe.setMood("curious");
  phoebe.lookAt(point.x, point.y, layout);
  moodUntil = time + 1.25;
  screenStatus.textContent = "Balon datang sendiri. Sentuh balon yang ingin dimainkan.";
}

function onSwipe(screenX, screenY, dx, dy) {
  beginAudio();
  if (questGoal) questGoal.textContent = "Bantu Phoebe kumpulkan bintang";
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
  if (lastMovedCount >= 4) {
    startPhoebeRide();
    if (now - lastGroupVoice > 9500) {
      audio.playPhoebe();
      lastGroupVoice = now;
    }
  }
}

if (soundToggle) {
  soundToggle.addEventListener("click", () => {
    if (!started) {
      started = true;
      audio.unlock();
    }
    const muted = audio.toggleMute();
    soundToggle.textContent = muted ? "🔇" : "🔊";
    soundToggle.setAttribute(
      "aria-label",
      muted ? "Nyalakan suara" : "Matikan suara",
    );
    screenStatus.textContent = muted ? "Suara dimatikan." : "Suara dinyalakan.";
  });
}

new Interaction(canvas, { onTap, onSwipe });
window.addEventListener("resize", resize, { passive: true });
window.addEventListener("orientationchange", resize, { passive: true });
resize();

// A full garden is ready immediately; more balloons drift in automatically.
for (let i = 0; i < INITIAL_BALLOONS; i += 1) {
  const x =
    layout.bounds.left +
    38 +
    Math.random() * Math.max(1, layout.width - 76);
  const y =
    layout.bounds.top +
    56 +
    Math.random() * Math.max(1, layout.bounds.bottom - layout.bounds.top - 100);
  spawnBalloon({ x, y }, i === 0 ? "star" : randomKind());
}
updateQuestProgress();

function update(dt) {
  time += dt;
  updateBombEffect(dt);
  const activeCount = balloons.reduce(
    (count, balloon) => count + (balloon.popped ? 0 : 1),
    0,
  );
  if (activeCount < TARGET_BALLOONS) {
    spawnAccumulator += dt;
    if (spawnAccumulator >= AUTO_SPAWN_INTERVAL) {
      spawnAccumulator = 0;
      spawnAutomaticBalloon();
    }
  } else {
    spawnAccumulator = 0;
  }
  const speedScale = Math.min(2.25, 1.75 + (starGoal - 3) * 0.25);
  for (let i = balloons.length - 1; i >= 0; i -= 1) {
    if (balloons[i].update(dt, time, layout.bounds, speedScale))
      balloons.splice(i, 1);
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
    if (bug.x > layout.width + 16) bug.x = -16;
    if (bug.x < -18) bug.x = layout.width + 16;
  }
  for (let i = particles.length - 1; i >= 0; i -= 1) {
    if (particles[i].age >= particles[i].life) particles.splice(i, 1);
  }
  for (let i = wind.length - 1; i >= 0; i -= 1) {
    if (wind[i].age >= wind[i].life) wind.splice(i, 1);
  }

  updatePhoebeRide(dt);

  if (!rideAnimation && time > moodUntil) {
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
  drawGarden(
    ctx,
    now,
    layout,
    balloons,
    particles,
    wind,
    butterflies,
    phoebe,
    rideAnimation?.balloon,
  );
  ctx.restore();
  if (bombDarken > 0) {
    ctx.fillStyle = `rgba(23, 29, 48, ${bombDarken})`;
    ctx.fillRect(0, 0, width, height);
  }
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
