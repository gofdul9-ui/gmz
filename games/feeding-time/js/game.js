import { GameAudio } from "./audio.js";
import { createFish, createFishSchool, FISH_POPULATION } from "./fish.js";
import { Interaction } from "./interaction.js";
import { Phoebe } from "./phoebe.js";
import { createLayout, drawScene, isWaterPoint } from "./scene.js";

const canvas = document.querySelector("#pond");
const ctx = canvas.getContext("2d", { alpha: false, desynchronized: true });
const status = document.querySelector("#screen-status");
const questProgress = document.querySelector("#quest-progress");
const questGoal = document.querySelector("#quest-goal");
const soundToggle = document.querySelector("[data-game-sound]");
const audio = new GameAudio();
const phoebe = new Phoebe();
const fish = [];
const respawnQueue = [];
const foods = [];
const fedFishThisRound = new Set();
const ripples = [];
const bubbles = [];
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

let viewWidth = window.innerWidth;
let viewHeight = window.innerHeight;
let pixelRatio = 1;
let scale = 1;
let offsetX = 0;
let layout;
let started = false;
let gameTime = 0;
let lastFrame = 0;
let ambientTimer = 0;
let lastSwipeSfx = 0;
let lastBubbleTrail = 0;
let lastBubbleSfx = 0;
let plantSway = 0;
let moodUntil = 0;
let snacksDropped = 0;

function resize() {
  const oldLayout = layout;
  viewWidth = Math.max(1, window.innerWidth);
  viewHeight = Math.max(1, window.innerHeight);
  pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(viewWidth * pixelRatio);
  canvas.height = Math.round(viewHeight * pixelRatio);
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  if (viewWidth < viewHeight) {
    scale = viewWidth / 432;
    offsetX = 0;
    layout = createLayout(viewHeight / scale, 432);
  } else {
    scale = viewHeight / 768;
    offsetX = 0;
    layout = createLayout(768, viewWidth / scale);
  }

  if (fish.length && oldLayout) {
    const ratioX = layout.water.rx / oldLayout.water.rx;
    const ratioY = layout.water.ry / oldLayout.water.ry;
    for (const swimmer of fish) {
      swimmer.x =
        layout.water.cx + (swimmer.x - oldLayout.water.cx) * ratioX;
      swimmer.homeX =
        layout.water.cx + (swimmer.homeX - oldLayout.water.cx) * ratioX;
      swimmer.y = layout.water.cy + (swimmer.y - oldLayout.water.cy) * ratioY;
      swimmer.homeY =
        layout.water.cy + (swimmer.homeY - oldLayout.water.cy) * ratioY;
    }
    for (const item of [...foods, ...bubbles, ...ripples]) {
      item.x = layout.water.cx + (item.x - oldLayout.water.cx) * ratioX;
      item.y = layout.water.cy + (item.y - oldLayout.water.cy) * ratioY;
      if ("targetY" in item)
        item.targetY =
          layout.water.cy + (item.targetY - oldLayout.water.cy) * ratioY;
    }
  } else if (!fish.length) {
    fish.push(...createFishSchool(layout));
  }
}

function stagePoint(x, y) {
  return { x: (x - offsetX) / scale, y: y / scale };
}

function clampToWater(point) {
  const { cx, cy, rx, ry } = layout.water;
  let dx = (point.x - cx) / rx;
  let dy = (point.y - cy) / ry;
  const distance = Math.hypot(dx, dy);
  const limit = 0.88;
  if (distance > limit) {
    dx = (dx / distance) * limit;
    dy = (dy / distance) * limit;
  }
  return { x: cx + dx * rx, y: cy + dy * ry };
}

function addRipple(x, y, color = "#f5ffff", duration = 0.85) {
  ripples.push({ x, y, age: 0, duration, color });
  if (ripples.length > 20) ripples.shift();
}

function addBubble(x, y, size = 3, life = 2) {
  bubbles.push({
    x,
    y,
    originX: x,
    radius: size,
    life: 0.2,
    remaining: life,
    duration: life,
    speed: 18 + Math.random() * 25,
    drift: (Math.random() - 0.5) * 16,
  });
  if (bubbles.length > 48) bubbles.shift();
}

function addFood(point) {
  const limit = layout.bounds;
  const target = clampToWater(point);
  snacksDropped += 1;
  const food = {
    special: snacksDropped % 4 === 0,
    x: Math.max(limit.left, Math.min(limit.right, target.x)),
    y: Math.max(layout.water.cy - layout.water.ry + 12, target.y - 74),
    targetY: Math.max(limit.top + 5, Math.min(limit.bottom, target.y)),
    velocity: 0,
    landed: false,
    eaten: false,
    life: 0,
    fish: null,
  };

  if (foods.length >= 3) {
    const removed = foods.shift();
    removed.fish?.cancelTarget(removed);
  }
  foods.push(food);
  addRipple(food.x, food.targetY, "#ffffff", 0.72);

  const hungry = fish
    .filter(
      (swimmer) =>
        swimmer.state === "hungry" || swimmer.state === "starving",
    )
    .sort(
      (a, b) =>
        Math.hypot(a.x - food.x, a.y - food.targetY) -
        Math.hypot(b.x - food.x, b.y - food.targetY),
    )[0];
  if (hungry?.feed(food)) food.fish = hungry;
}

function updateQuestProgress() {
  if (!questProgress) return;
  questProgress.textContent = `${fedFishThisRound.size} / ${FISH_POPULATION} ikan`;
  questProgress.setAttribute(
    "aria-label",
    `${fedFishThisRound.size} dari ${FISH_POPULATION} ikan sudah makan`,
  );
}

function onTap(screenX, screenY) {
  if (questGoal) questGoal.textContent = "Beri makan semua ikan";
  if (!started) {
    started = true;
    audio.unlock();
    audio.playPhoebe({ force: true });
    status.textContent = "Phoebe menemani ikan bermain di kolam.";
  }
  const point = stagePoint(screenX, screenY);
  const waterPoint = clampToWater(point);
  phoebe.lookAt(waterPoint.x, waterPoint.y, layout);
  addFood(waterPoint);
  const latestFood = foods[foods.length - 1];
  audio.playSfx(latestFood?.special ? "happy" : "splash");
  audio.playSfx(latestFood?.special ? "bubblePop" : "pop");
  if (latestFood?.special) {
    if (questGoal) questGoal.textContent = "Camilan bintang spesial!";
    phoebe.surprise();
    addRipple(waterPoint.x, waterPoint.y, "#fff4ae", 1.25);
    for (let i = 0; i < 6; i += 1) {
      const angle = (Math.PI * 2 * i) / 6;
      addBubble(
        waterPoint.x + Math.cos(angle) * 20,
        waterPoint.y + Math.sin(angle) * 12,
        3 + (i % 2),
        1.6,
      );
    }
    status.textContent = "Camilan bintang! Phoebe kaget senang.";
  } else {
    phoebe.setMood("curious");
  }
  moodUntil = gameTime + 1.7;
}

function onSwipe(screenX, screenY, screenDX, screenDY) {
  if (questGoal) questGoal.textContent = "Beri makan semua ikan";
  if (!started) {
    started = true;
    audio.unlock();
    audio.playPhoebe({ force: true });
    status.textContent = "Riak lembut bergerak di kolam.";
  }
  const point = clampToWater(stagePoint(screenX, screenY));
  phoebe.lookAt(point.x, point.y, layout);
  const dx = screenDX / scale;
  const dy = screenDY / scale;
  addRipple(point.x, point.y);
  const now = performance.now();
  plantSway = Math.max(-11, Math.min(11, dx * 0.34 + dy * 0.07));
  if (now - lastBubbleTrail > 54) {
    addBubble(
      point.x + (Math.random() - 0.5) * 7,
      point.y,
      2.2 + Math.random() * 2.4,
      1.2 + Math.random(),
    );
    lastBubbleTrail = now;
  }
  fish.forEach((swimmer) => {
    if (Math.hypot(swimmer.x - point.x, swimmer.y - point.y) < 190) {
      swimmer.followWater(dx, dy, layout.bounds);
    }
  });
  if (now - lastSwipeSfx > 260) {
    audio.playSfx("ripple");
    lastSwipeSfx = now;
  }
  if (now - lastBubbleSfx > 620) {
    audio.playSfx("bubblePop");
    lastBubbleSfx = now;
  }
  phoebe.setMood("curious");
  moodUntil = gameTime + 1.6;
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
    status.textContent = muted ? "Suara dimatikan." : "Suara dinyalakan.";
  });
}

new Interaction(canvas, { onTap, onSwipe });
window.addEventListener("resize", resize, { passive: true });
window.addEventListener("orientationchange", resize, { passive: true });
resize();
updateQuestProgress();

function update(dt) {
  gameTime += dt;
  ambientTimer += dt;
  plantSway *= Math.exp(-dt * 3.6);
  if (ambientTimer > (reducedMotion ? 2.1 : 1.25)) {
    ambientTimer = 0;
    const x = layout.water.cx + (Math.random() - 0.5) * layout.water.rx * 1.35;
    const y = layout.water.cy + (Math.random() - 0.5) * layout.water.ry * 1.25;
    if (isWaterPoint(x, y, layout.water))
      addBubble(x, y, 2 + Math.random() * 2.5, 2 + Math.random() * 1.6);
  }

  for (const food of foods) {
    food.life += dt;
    if (!food.landed) {
      food.velocity += 410 * dt;
      food.y += food.velocity * dt;
      if (food.y >= food.targetY) {
        food.y = food.targetY;
        food.landed = true;
        food.velocity = 0;
        addRipple(food.x, food.y, "#efffff", 0.75);
        audio.playSfx("plop");
        audio.playSfx("bubbles");
        addBubble(food.x + 5, food.y - 4, 2.4, 1.1);
      }
    }
  }

  const departedFish = [];
  for (const swimmer of fish) {
    const result = swimmer.update(dt, gameTime, layout.bounds);
    if (result === "died") {
      fedFishThisRound.delete(swimmer.id);
      const abandonedFood = foods.find((food) => food.fish === swimmer);
      if (abandonedFood) {
        abandonedFood.fish = null;
        abandonedFood.eaten = true;
      }
      updateQuestProgress();
      status.textContent = "Seekor ikan terlalu lama kelaparan. Jangan khawatir, ia akan kembali setelah beristirahat.";
      for (let i = 0; i < 4; i += 1)
        addBubble(
          swimmer.x + (Math.random() - 0.5) * 22,
          swimmer.y,
          2.4 + Math.random() * 2,
          1.5,
        );
      continue;
    }
    if (result === "gone") {
      departedFish.push(swimmer);
      continue;
    }
    if (result === "ate") {
      const servedFood = foods.find(
        (food) => food.fish === swimmer && !food.eaten,
      );
      for (const food of foods) {
        if (food.fish === swimmer) food.eaten = true;
      }
      if (!fedFishThisRound.has(swimmer.id))
        fedFishThisRound.add(swimmer.id);
      const roundComplete = fedFishThisRound.size >= FISH_POPULATION;
      if (roundComplete) fedFishThisRound.clear();
      updateQuestProgress();
      for (let i = 0; i < 4; i += 1) {
        addBubble(
          swimmer.x + (Math.random() - 0.5) * 24,
          swimmer.y + (Math.random() - 0.5) * 14,
          2.2 + Math.random() * 2.8,
          1.2 + Math.random(),
        );
      }
      addRipple(swimmer.x, swimmer.y, "#ffffff", 1.0);
      phoebe.lookAt(swimmer.x, swimmer.y, layout);
      audio.playSfx("munch");
      audio.playSfx("happy");
      audio.playPhoebe({ queue: true });
      if (!roundComplete && questGoal)
        questGoal.textContent = "Beri makan semua ikan";
      if (roundComplete) {
        if (questGoal) questGoal.textContent = "Semua ikan kenyang!";
        phoebe.celebrate();
        fish.forEach((friend) => friend.celebrate());
        addRipple(swimmer.x, swimmer.y, "#fff2ad", 1.25);
        moodUntil = gameTime + 3.8;
        status.textContent = "Semua ikan sudah makan! Phoebe kaget senang merayakannya.";
      } else if (servedFood?.special) {
        phoebe.celebrate();
        swimmer.celebrate();
        moodUntil = gameTime + 3.2;
        status.textContent = "Camilan bintang! Phoebe dan ikan merayakannya.";
      } else {
        phoebe.surprise();
        moodUntil = gameTime + 2.7;
        status.textContent = `${fedFishThisRound.size} dari ${FISH_POPULATION} ikan sudah makan.`;
      }
    }
  }

  for (const swimmer of departedFish) {
    const index = fish.indexOf(swimmer);
    if (index !== -1) fish.splice(index, 1);
    respawnQueue.push({ id: swimmer.id, dueAt: gameTime + 6 });
  }
  for (let index = respawnQueue.length - 1; index >= 0; index -= 1) {
    const waiting = respawnQueue[index];
    if (
      waiting.dueAt <= gameTime &&
      !fish.some((swimmer) => swimmer.id === waiting.id)
    ) {
      fish.push(createFish(layout, waiting.id, "hungry"));
      respawnQueue.splice(index, 1);
      status.textContent = "Seekor ikan kembali ke kolam setelah beristirahat. Beri camilan agar tetap sehat!";
    }
  }

  for (const bubble of bubbles) {
    bubble.life += dt;
    bubble.remaining -= dt;
    bubble.y -= bubble.speed * dt;
    bubble.x =
      bubble.originX +
      Math.sin(gameTime * 1.5 + bubble.originX) * bubble.drift * 0.07;
  }
  for (const ripple of ripples) ripple.age += dt;
  for (let i = foods.length - 1; i >= 0; i -= 1) {
    if (foods[i].eaten || foods[i].life > 5) {
      if (!foods[i].eaten) foods[i].fish?.cancelTarget(foods[i]);
      foods.splice(i, 1);
    }
  }
  for (let i = bubbles.length - 1; i >= 0; i -= 1) {
    if (bubbles[i].remaining <= 0) bubbles.splice(i, 1);
  }
  for (let i = ripples.length - 1; i >= 0; i -= 1) {
    if (ripples[i].age >= ripples[i].duration) ripples.splice(i, 1);
  }

  if (gameTime > moodUntil) {
    const activeMeal = fish.some((swimmer) => swimmer.state === "eating");
    const anyFullFish = fish.some((swimmer) => swimmer.state === "full");
    const hungryForAWhile =
      !anyFullFish &&
      started &&
      fish.some(
        (swimmer) =>
          swimmer.state === "hungry" || swimmer.state === "starving",
      ) &&
      gameTime > 6;
    phoebe.setMood(
      activeMeal ? "surprised" : hungryForAWhile ? "curious" : "happy",
    );
  }
  phoebe.update(dt);
}

function render(now) {
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.fillStyle = "#d9f2ff";
  ctx.fillRect(0, 0, viewWidth, viewHeight);
  ctx.save();
  ctx.translate(offsetX, 0);
  ctx.scale(scale, scale);
  drawScene(ctx, now, layout, fish, phoebe, bubbles, ripples, foods, plantSway);
  ctx.restore();
}

function frame(timestamp) {
  if (!lastFrame) lastFrame = timestamp;
  const frameDelta = Math.min((timestamp - lastFrame) / 1000, 0.04);
  const dt = frameDelta * (reducedMotion ? 0.65 : 1);
  lastFrame = timestamp;
  update(dt);
  render(gameTime);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
