export class Interaction {
  constructor(canvas, { onTap, onSwipe }) {
    this.canvas = canvas;
    this.onTap = onTap;
    this.onSwipe = onSwipe;
    this.pointer = null;
    this.lastMove = null;
    this.startPoint = null;
    this.swiped = false;
    this.lastEmit = 0;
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
    if (this.pointer !== null) return;
    this.pointer = event.pointerId;
    this.lastMove = this.point(event);
    this.startPoint = this.lastMove;
    this.lastEmit = event.timeStamp;
    this.dragged = false;
    this.swiped = false;
    this.canvas.setPointerCapture?.(event.pointerId);
  }

  move(event) {
    if (this.pointer !== event.pointerId || !this.lastMove) return;
    event.preventDefault();
    const point = this.point(event);
    const dx = point.x - this.lastMove.x;
    const dy = point.y - this.lastMove.y;
    const distance = Math.hypot(dx, dy);
    if (distance >= 7) this.dragged = true;
    if (distance >= 12 || event.timeStamp - this.lastEmit > 80) {
      this.onSwipe(point.x, point.y, dx, dy);
      this.swiped = true;
      this.lastMove = point;
      this.lastEmit = event.timeStamp;
    }
  }

  end(event) {
    if (this.pointer !== event.pointerId) return;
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
    this.pointer = null;
    this.lastMove = null;
    this.startPoint = null;
  }
}
