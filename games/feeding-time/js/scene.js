export function createLayout(height, width = 432) {
  const water = {
    cx: width / 2,
    cy: height * 0.7,
    rx: Math.min(width * 0.46, height * 0.67),
    ry: height * 0.22,
  };
  return {
    width,
    height,
    water,
    bounds: {
      left: water.cx - water.rx + 18,
      right: water.cx + water.rx - 18,
      top: water.cy - water.ry + 28,
      bottom: water.cy + water.ry - 26,
    },
    phoebe: { x: Math.max(132, width * 0.16), y: height * 0.79 },
  };
}

export function isWaterPoint(x, y, water) {
  const dx = (x - water.cx) / water.rx;
  const dy = (y - water.cy) / water.ry;
  return dx * dx + dy * dy <= 1;
}

function cloud(ctx, x, y, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(255,255,255,.82)";
  ctx.beginPath();
  ctx.ellipse(0, 13, 39, 13, 0, 0, Math.PI * 2);
  ctx.arc(-16, 5, 16, Math.PI, Math.PI * 2);
  ctx.arc(1, -3, 21, Math.PI, Math.PI * 2);
  ctx.arc(22, 6, 14, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function flower(ctx, x, y, size, color, now) {
  const wobble = Math.sin(now * 1.4 + x) * 0.05;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(wobble);
  ctx.strokeStyle = "#5eaf8e";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, size * 0.2);
  ctx.quadraticCurveTo(-3, size * 0.8, 0, size * 1.45);
  ctx.stroke();
  ctx.fillStyle = "#82d0aa";
  ctx.beginPath();
  ctx.ellipse(-7, size * 0.95, 8, 4, -0.4, 0, Math.PI * 2);
  ctx.ellipse(7, size * 1.2, 8, 4, 0.4, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 5; i += 1) {
    const angle = (i * Math.PI * 2) / 5;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(
      Math.cos(angle) * size * 0.32,
      Math.sin(angle) * size * 0.32,
      size * 0.23,
      size * 0.15,
      angle,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.fillStyle = "#ffdf83";
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGround(ctx, layout, now) {
  const width = layout.width ?? 432;
  const horizon = layout.height * 0.47;
  ctx.fillStyle = "#a8e1ba";
  ctx.beginPath();
  ctx.moveTo(0, horizon + 34);
  for (let i = 0; i < 6; i += 1) {
    const endX = (width * (i + 1)) / 6;
    const midX = (width * (i + 0.5)) / 6;
    ctx.quadraticCurveTo(
      midX,
      horizon - 24 + (i % 2) * 18,
      endX,
      horizon + (i % 2 ? -8 : 10),
    );
  }
  ctx.lineTo(width, layout.height);
  ctx.lineTo(0, layout.height);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#84d2a5";
  ctx.beginPath();
  ctx.moveTo(0, horizon + 79);
  for (let i = 0; i < 5; i += 1) {
    const endX = (width * (i + 1)) / 5;
    const midX = (width * (i + 0.5)) / 5;
    ctx.quadraticCurveTo(midX, horizon + (i % 2 ? 5 : 18), endX, horizon + 72);
  }
  ctx.lineTo(width, layout.height);
  ctx.lineTo(0, layout.height);
  ctx.closePath();
  ctx.fill();

  const grassCount = Math.ceil(width / 72);
  for (let i = 0; i < grassCount; i += 1) {
    const x = ((i + 0.4) * width) / grassCount;
    const y = horizon + 52 + Math.sin(now + i * 1.3) * 4;
    ctx.strokeStyle = "rgba(74,160,112,.52)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y + 11);
    ctx.quadraticCurveTo(x - 4, y, x - 3, y - 11);
    ctx.moveTo(x, y + 9);
    ctx.quadraticCurveTo(x + 7, y + 1, x + 8, y - 8);
    ctx.stroke();
  }
}

function drawWater(ctx, layout, now) {
  const { cx, cy, rx, ry } = layout.water;
  ctx.save();
  ctx.shadowColor = "rgba(69,135,156,.19)";
  ctx.shadowBlur = 22;
  ctx.fillStyle = "#d5f3dc";
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, rx + 7, ry + 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#f8ffdf";
  ctx.strokeStyle = "#fbffed";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 5, ry - 5, 0, 0, Math.PI * 2);
  ctx.clip();
  const water = ctx.createLinearGradient(0, cy - ry, 0, cy + ry);
  water.addColorStop(0, "#8fe2ed");
  water.addColorStop(0.52, "#69cfe3");
  water.addColorStop(1, "#58bdd9");
  ctx.fillStyle = water;
  ctx.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);

  ctx.globalAlpha = 0.24;
  ctx.strokeStyle = "#f7ffff";
  ctx.lineWidth = 3;
  for (let row = 0; row < 7; row += 1) {
    const y = cy - ry * 0.66 + row * 43;
    ctx.beginPath();
    for (let x = cx - rx; x <= cx + rx; x += 5) {
      const waveY = y + Math.sin(x * 0.035 + now * 1.1 + row) * 2.8;
      if (x === cx - rx) ctx.moveTo(x, waveY);
      else ctx.lineTo(x, waveY);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function drawPlant(ctx, x, y, scale, now, color = "#3e9f8b", touchSway = 0) {
  ctx.save();
  ctx.translate(x, y);
  const sway = Math.sin(now * 1.2 + x) * 3 + touchSway;
  ctx.strokeStyle = color;
  ctx.lineWidth = 4 * scale;
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i += 1) {
    const direction = i % 2 ? 1 : -1;
    const height = (42 + i * 7) * scale;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(
      sway * direction,
      -height * 0.55,
      direction * (11 + i * 5) * scale + sway,
      -height,
    );
    ctx.stroke();
    ctx.fillStyle = i % 2 ? "#76d0ad" : "#8cdbb4";
    ctx.beginPath();
    ctx.ellipse(
      direction * (10 + i * 5) * scale + sway,
      -height,
      9 * scale,
      4.5 * scale,
      direction * -0.55,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }
  ctx.restore();
}

export function drawScene(
  ctx,
  now,
  layout,
  fish,
  phoebe,
  bubbles,
  ripples,
  foods,
  touchSway = 0,
) {
  const width = layout.width ?? 432;
  const sky = ctx.createLinearGradient(0, 0, 0, layout.height);
  sky.addColorStop(0, "#bfeeff");
  sky.addColorStop(0.45, "#e6faff");
  sky.addColorStop(1, "#e3f8df");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, layout.height);

  const sunX = width * 0.82;
  const sunY = layout.height * 0.1;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, 54);
  sunGlow.addColorStop(0, "rgba(255,232,152,.7)");
  sunGlow.addColorStop(1, "rgba(255,232,152,0)");
  ctx.fillStyle = sunGlow;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffe69c";
  ctx.beginPath();
  ctx.arc(sunX, sunY, 25 + Math.sin(now * 0.8) * 1.3, 0, Math.PI * 2);
  ctx.fill();
  cloud(
    ctx,
    width * 0.17 + Math.sin(now * 0.11) * 8,
    layout.height * 0.12,
    0.85,
  );
  cloud(
    ctx,
    width * 0.58 + Math.sin(now * 0.08 + 2) * 11,
    layout.height * 0.2,
    0.59,
  );
  drawGround(ctx, layout, now);
  drawWater(ctx, layout, now);

  ctx.save();
  const { cx, cy, rx, ry } = layout.water;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 6, ry - 6, 0, 0, Math.PI * 2);
  ctx.clip();

  for (const ripple of ripples) {
    const progress = Math.min(1, ripple.age / ripple.duration);
    ctx.globalAlpha = (1 - progress) * 0.65;
    ctx.strokeStyle = ripple.color || "#f2ffff";
    ctx.lineWidth = 3 - progress * 1.2;
    ctx.beginPath();
    ctx.ellipse(
      ripple.x,
      ripple.y,
      9 + progress * 52,
      4 + progress * 18,
      0,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  for (const bubble of bubbles) {
    const alpha =
      Math.min(1, bubble.life / 0.4) * Math.min(1, bubble.remaining / 0.35);
    ctx.globalAlpha = alpha * 0.72;
    ctx.strokeStyle = "#f5ffff";
    ctx.lineWidth = Math.max(1, bubble.radius * 0.24);
    ctx.fillStyle = "rgba(242,255,255,.22)";
    ctx.beginPath();
    ctx.arc(bubble.x, bubble.y, bubble.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.globalAlpha = alpha * 0.9;
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(
      bubble.x - bubble.radius * 0.32,
      bubble.y - bubble.radius * 0.36,
      Math.max(0.8, bubble.radius * 0.18),
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  fish.forEach((oneFish) => oneFish.draw(ctx, now));

  for (const food of foods) {
    if (food.eaten) continue;
    const bounce = food.landed ? Math.sin(now * 4 + food.x) * 1.4 : 0;
    ctx.save();
    ctx.translate(food.x, food.y + bounce);
    ctx.globalAlpha = food.life > 4 ? Math.max(0, 5 - food.life) : 1;
    ctx.fillStyle = "rgba(83,126,111,.18)";
    ctx.beginPath();
    ctx.ellipse(0, 8, 8, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    if (food.special) {
      ctx.rotate(Math.sin(now * 5 + food.x) * 0.12);
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 17);
      glow.addColorStop(0, "rgba(255,247,191,.92)");
      glow.addColorStop(1, "rgba(255,220,130,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffd66f";
      ctx.beginPath();
      for (let point = 0; point < 10; point += 1) {
        const angle = -Math.PI / 2 + (point * Math.PI) / 5;
        const radius = point % 2 ? 5.5 : 11;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (point === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.9)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
    } else {
      const pellet = ctx.createRadialGradient(-3, -4, 1, 1, 1, 9);
      pellet.addColorStop(0, "#fff1bb");
      pellet.addColorStop(0.56, "#ffcd72");
      pellet.addColorStop(1, "#f3a35b");
      ctx.fillStyle = pellet;
      ctx.beginPath();
      ctx.ellipse(0, 0, 7.5, 6.5, -0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();

  // Lily pads and reeds make the water's edge feel like a little garden.
  ctx.fillStyle = "#50b89d";
  for (const pad of [
    [cx + rx * 0.53, cy - ry * 0.75, 16],
    [cx - rx * 0.68, cy + ry * 0.55, 13],
    [cx + rx * 0.72, cy + ry * 0.47, 11],
  ]) {
    ctx.beginPath();
    ctx.ellipse(
      pad[0],
      pad[1],
      pad[2],
      pad[2] * 0.43,
      -0.12,
      0.2,
      Math.PI * 1.85,
    );
    ctx.lineTo(pad[0], pad[1]);
    ctx.closePath();
    ctx.fill();
  }
  drawPlant(ctx, width * 0.055, cy + ry * 0.52, 0.8, now, "#399c91", touchSway);
  drawPlant(ctx, width * 0.945, cy + ry * 0.5, 0.7, now, "#43a78b", -touchSway);
  flower(ctx, width * 0.9, layout.height * 0.5, 9, "#ff93af", now);
  flower(ctx, width * 0.07, layout.height * 0.53, 7, "#fff0a3", now + 1);

  // A few lazy air bubbles and tiny grass flowers keep the pond alive at rest.
  for (let i = 0; i < 5; i += 1) {
    const x = (width * (i + 0.5)) / 5;
    const y = layout.height * 0.48 + Math.sin(now * 0.5 + i) * 5;
    ctx.fillStyle = "rgba(255,255,255,.45)";
    ctx.beginPath();
    ctx.arc(x, y, 2.2 + (i % 2), 0, Math.PI * 2);
    ctx.fill();
  }
  phoebe.draw(ctx, now, layout);
}
