function cloud(ctx, x, y, scale = 1, alpha = 0.82) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.ellipse(0, 12, 40, 14, 0, 0, Math.PI * 2);
  ctx.arc(-20, 7, 17, Math.PI, Math.PI * 2);
  ctx.arc(1, -1, 23, Math.PI, Math.PI * 2);
  ctx.arc(23, 7, 16, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function flower(ctx, x, y, size, color, now) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(now * 1.4 + x) * 0.055);
  ctx.strokeStyle = "#569d70";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.2);
  ctx.quadraticCurveTo(-2, size, 0, size * 1.7);
  ctx.stroke();
  ctx.fillStyle = "#77c88e";
  ctx.beginPath();
  ctx.ellipse(-5, size, 7, 3, -0.45, 0, Math.PI * 2);
  ctx.ellipse(5, size * 1.25, 7, 3, 0.45, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 5; i += 1) {
    const angle = (Math.PI * 2 * i) / 5;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(angle) * size * 0.34,
      Math.sin(angle) * size * 0.34,
      size * 0.23,
      size * 0.15,
      angle,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.fillStyle = "#ffe28a";
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function tree(ctx, x, y, size, time) {
  ctx.save();
  const sway = Math.sin(time * 0.45 + x) * 2.2;
  ctx.translate(x, y);
  ctx.strokeStyle = "#ad805f";
  ctx.lineWidth = 7 * size;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(sway, -34 * size, 0, -78 * size);
  ctx.stroke();
  const crowns = [
    [-17, -75, "#93dca7"],
    [14, -83, "#a9e8b4"],
    [0, -104, "#b8eab1"],
  ];
  crowns.forEach(([cx, cy, color]) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx * size + sway, cy * size, 25 * size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.22)";
    ctx.beginPath();
    ctx.arc((cx - 6) * size + sway, (cy - 7) * size, 8 * size, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function butterfly(ctx, bug, time) {
  const flap = Math.sin(time * 15 + bug.phase) * 0.52;
  ctx.save();
  ctx.translate(bug.x, bug.y);
  ctx.rotate(Math.sin(time * 2 + bug.phase) * 0.16);
  ctx.fillStyle = bug.color;
  ctx.beginPath();
  ctx.ellipse(-4, 0, 5, 3 + Math.abs(flap) * 3, -flap * 0.5, 0, Math.PI * 2);
  ctx.ellipse(4, 0, 5, 3 + Math.abs(flap) * 3, flap * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#6c6684";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, -2);
  ctx.lineTo(0, 2);
  ctx.stroke();
  ctx.restore();
}

function drawParticle(ctx, particle) {
  const progress = particle.age / particle.life;
  const alpha = Math.max(0, 1 - progress);
  const size = particle.size * (0.82 + progress * 0.28);
  ctx.save();
  ctx.translate(particle.x, particle.y);
  ctx.rotate(particle.rotation + progress * particle.spin);
  ctx.globalAlpha = alpha;
  if (particle.kind === "heart") {
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.4);
    ctx.bezierCurveTo(-size, -size * 0.05, -size * 0.5, -size, 0, -size * 0.45);
    ctx.bezierCurveTo(size * 0.5, -size, size, -size * 0.05, 0, size * 0.4);
    ctx.fill();
  } else if (particle.kind === "star") {
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    for (let i = 0; i < 10; i += 1) {
      const angle = -Math.PI / 2 + (i * Math.PI) / 5;
      const radius = i % 2 ? size * 0.45 : size;
      const x = Math.cos(angle) * radius;
      const y = Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  } else if (particle.kind === "bubble") {
    ctx.strokeStyle = "rgba(255,255,255,.95)";
    ctx.lineWidth = 1.6;
    ctx.fillStyle = "rgba(255,255,255,.2)";
    ctx.beginPath();
    ctx.arc(0, 0, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.ellipse(0, 0, size * 0.72, size * 0.46, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawWind(ctx, wind) {
  for (const puff of wind) {
    const t = puff.age / puff.life;
    ctx.globalAlpha = (1 - t) * 0.42;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2.3 - t;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(puff.x, puff.y);
    ctx.quadraticCurveTo(
      puff.x - puff.vx * 0.15,
      puff.y - puff.vy * 0.1,
      puff.x - puff.vx * 0.32,
      puff.y - puff.vy * 0.2,
    );
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

export function drawGarden(
  ctx,
  time,
  layout,
  balloons,
  particles,
  wind,
  butterflies,
  phoebe,
  rideBalloon = null,
) {
  const h = layout.height;
  const w = layout.width ?? 432;
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, "#aee4ff");
  sky.addColorStop(0.53, "#e6faff");
  sky.addColorStop(1, "#e9f8df");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // Soft sun glow and low-contrast rays, kept calm and non-flashing.
  const sunX = w * 0.82;
  const sunY = h * 0.13;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 83);
  glow.addColorStop(0, "rgba(255,231,164,.48)");
  glow.addColorStop(1, "rgba(255,231,164,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 84, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffe9a6";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 25 + Math.sin(time * 0.55) * 1.2, 0, Math.PI * 2);
  ctx.fill();
  cloud(ctx, w * 0.17 + Math.sin(time * 0.1) * 9, h * 0.12, 0.82);
  cloud(
    ctx,
    w * 0.54 + Math.sin(time * 0.075 + 1.4) * 12,
    h * 0.23,
    0.58,
    0.74,
  );
  cloud(ctx, w * 0.92 + Math.sin(time * 0.06 + 2) * 7, h * 0.08, 0.5, 0.65);

  const horizon = h * 0.61;
  ctx.fillStyle = "#bbe9bd";
  ctx.beginPath();
  ctx.moveTo(0, horizon + 10);
  for (let i = 0; i < 6; i += 1) {
    const endX = (w * (i + 1)) / 6;
    const midX = (w * (i + 0.5)) / 6;
    ctx.quadraticCurveTo(
      midX,
      horizon - 38 + (i % 2) * 14,
      endX,
      horizon + (i % 2 ? -3 : 8),
    );
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#94dca8";
  ctx.beginPath();
  ctx.moveTo(0, horizon + 62);
  for (let i = 0; i < 5; i += 1) {
    const endX = (w * (i + 1)) / 5;
    const midX = (w * (i + 0.5)) / 5;
    ctx.quadraticCurveTo(
      midX,
      horizon + (i % 2 ? 15 : 2),
      endX,
      horizon + 62,
    );
  }
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  tree(ctx, w * 0.9, horizon + 19, 0.76, time);
  tree(ctx, w * 0.05, horizon + 46, 0.52, time + 2);
  tree(ctx, w * 0.71, horizon + 70, 0.43, time + 4);

  const grassCount = Math.ceil(w / 46);
  for (let i = 0; i < grassCount; i += 1) {
    const x = ((i + 0.3) * w) / grassCount;
    const y = horizon + 94 + Math.sin(time * 1.6 + i * 2) * 3;
    ctx.strokeStyle = "rgba(63,151,93,.57)";
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(x, y + 7);
    ctx.quadraticCurveTo(x - 3, y, x - 1, y - 7);
    ctx.moveTo(x, y + 6);
    ctx.quadraticCurveTo(x + 4, y + 1, x + 6, y - 5);
    ctx.stroke();
  }

  const flowerY = horizon + 55;
  const flowers = [
    [w * 0.05, 9, "#ff93a7"],
    [w * 0.41, 7, "#ffe89b"],
    [w * 0.62, 8, "#c4a3f5"],
    [w * 0.95, 8, "#ffb8d0"],
    [w * 0.81, 6, "#fff1a5"],
    [w * 0.26, 6, "#ffb2b4"],
  ];
  flowers.forEach(([x, size, color], index) =>
    flower(ctx, x, flowerY + (index % 2) * 25, size, color, time),
  );

  butterflies.forEach((bug) => butterfly(ctx, bug, time));
  drawWind(ctx, wind);
  balloons.forEach((balloon) => balloon.draw(ctx, time));
  rideBalloon?.draw(ctx, time);
  particles.forEach((particle) => drawParticle(ctx, particle));
  phoebe.draw(ctx, time, layout);
}
