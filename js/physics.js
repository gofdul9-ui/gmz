export function pushAlongSwipe(balloons, x, y, dx, dy) {
  for (const balloon of balloons) {
    if (balloon.popped) continue;
    const distance = Math.hypot(balloon.x - x, balloon.y - y);
    const reach = 150 + balloon.radius;
    if (distance >= reach) continue;
    const influence = 1 - distance / reach;
    balloon.vx = Math.max(
      -105,
      Math.min(105, balloon.vx + dx * 0.82 * influence),
    );
    balloon.vy = Math.max(
      -92,
      Math.min(70, balloon.vy + dy * 0.74 * influence),
    );
  }
}

export function resolveBalloonCollisions(balloons, bounds) {
  let contacts = 0;
  for (let i = 0; i < balloons.length; i += 1) {
    const a = balloons[i];
    if (a.popped) continue;
    for (let j = i + 1; j < balloons.length; j += 1) {
      const b = balloons[j];
      if (b.popped) continue;
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      let distance = Math.hypot(dx, dy);
      const minDistance = (a.radius + b.radius) * 0.92;
      if (distance >= minDistance) continue;
      contacts += 1;
      if (distance < 0.01) {
        dx = 1;
        dy = 0;
        distance = 1;
      }
      const nx = dx / distance;
      const ny = dy / distance;
      const overlap = minDistance - distance;
      const separation = overlap * 0.22;
      a.x -= nx * separation;
      a.y -= ny * separation;
      b.x += nx * separation;
      b.y += ny * separation;
      const closing = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (closing < 0) {
        const gentleBounce = Math.min(12, -closing * 0.18);
        a.vx -= nx * gentleBounce;
        a.vy -= ny * gentleBounce;
        b.vx += nx * gentleBounce;
        b.vy += ny * gentleBounce;
      }
      a.x = Math.max(
        bounds.left + a.radius,
        Math.min(bounds.right - a.radius, a.x),
      );
      b.x = Math.max(
        bounds.left + b.radius,
        Math.min(bounds.right - b.radius, b.x),
      );
    }
  }
  return contacts;
}
