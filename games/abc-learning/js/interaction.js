export class Interaction {
  constructor(root, { onTap, onSwipe }) {
    this.root = root;
    this.onTap = onTap;
    this.onSwipe = onSwipe;
    this.pointerId = null;
    this.origin = null;
    this.last = null;
    this.target = null;
    root.addEventListener("pointerdown", (event) => this.start(event));
    root.addEventListener("pointermove", (event) => this.move(event));
    root.addEventListener("pointerup", (event) => this.end(event));
    root.addEventListener("pointercancel", (event) => this.cancel(event));
    root.addEventListener("contextmenu", (event) => event.preventDefault());
  }

  start(event) {
    if (this.pointerId !== null || event.button > 0) return;
    this.pointerId = event.pointerId;
    this.origin = { x: event.clientX, y: event.clientY };
    this.last = this.origin;
    this.target = event.target.closest("button, .object-reveal") || null;
    this.root.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  }

  move(event) {
    if (this.pointerId !== event.pointerId || !this.last) return;
    event.preventDefault();
    const dx = event.clientX - this.last.x;
    const dy = event.clientY - this.last.y;
    this.last = { x: event.clientX, y: event.clientY };
    const totalX = event.clientX - this.origin.x;
    const totalY = event.clientY - this.origin.y;
    this.onSwipe({
      dx,
      dy,
      totalX,
      totalY,
      x: event.clientX,
      y: event.clientY,
      target: this.target,
      phase: "move",
    });
  }

  end(event) {
    if (this.pointerId !== event.pointerId) return;
    const totalX = event.clientX - this.origin.x;
    const totalY = event.clientY - this.origin.y;
    if (Math.hypot(totalX, totalY) < 14)
      this.onTap({ target: this.target, x: event.clientX, y: event.clientY });
    else
      this.onSwipe({
        dx: 0,
        dy: 0,
        totalX,
        totalY,
        x: event.clientX,
        y: event.clientY,
        target: this.target,
        phase: "end",
      });
    this.reset();
  }

  cancel(event) {
    if (this.pointerId === event.pointerId) this.reset();
  }

  reset() {
    this.pointerId = null;
    this.origin = null;
    this.last = null;
    this.target = null;
  }
}
