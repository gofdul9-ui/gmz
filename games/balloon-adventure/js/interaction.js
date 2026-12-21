export class Interaction {
  constructor(canvas, { onTap, onSwipe }) {
    this.canvas = canvas;
    this.onTap = onTap;
    this.onSwipe = onSwipe;
    this.pointerId = null;
    this.startPoint = null;
    this.lastPoint = null;
    this.lastEmit = 0;
    this.dragged = false;
    this.swiped = false;
    canvas.addEventListener("pointerdown", (event) => this.start(event));
    canvas.addEventListener("pointermove", (event) => this.move(event));
    canvas.addEventListener("pointerup", (event) => this.end(event));
    canvas.addEventListener("pointercancel", (event) => this.end(event));
    canvas.addEventListener("contextmenu", (event) => event.preventDefault());
  }

  point(event) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  start(event) {
    event.preventDefault();
    if (this.pointerId !== null) return;
    this.pointerId = event.pointerId;
    this.startPoint = this.point(event);
    this.lastPoint = this.startPoint;
    this.lastEmit = event.timeStamp;
    this.dragged = false;
    this.swiped = false;
    this.canvas.setPointerCapture?.(event.pointerId);
  }

  move(event) {
    if (this.pointerId !== event.pointerId || !this.lastPoint) return;
    event.preventDefault();
    const point = this.point(event);
    const dx = point.x - this.lastPoint.x;
    const dy = point.y - this.lastPoint.y;
    const distance = Math.hypot(dx, dy);
    if (
      Math.hypot(point.x - this.startPoint.x, point.y - this.startPoint.y) >= 7
    )
      this.dragged = true;
    if (distance >= 11 || event.timeStamp - this.lastEmit > 70) {
      this.onSwipe(point.x, point.y, dx, dy);
      this.swiped = true;
      this.lastPoint = point;
      this.lastEmit = event.timeStamp;
    }
  }

  end(event) {
    if (this.pointerId !== event.pointerId) return;
    event.preventDefault();
    const point = this.point(event);
    if (!this.dragged && event.type === "pointerup") {
      this.onTap(point.x, point.y);
    } else if (this.dragged && !this.swiped && event.type === "pointerup") {
      this.onSwipe(
        point.x,
        point.y,
        point.x - this.startPoint.x,
        point.y - this.startPoint.y,
      );
    }
    this.pointerId = null;
    this.startPoint = null;
    this.lastPoint = null;
  }
}
