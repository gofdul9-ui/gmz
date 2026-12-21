export class Progress {
  constructor(key, total = 26) {
    this.key = key;
    this.total = total;
    this.state = this.load();
  }
  load() {
    try {
      const parsed = JSON.parse(localStorage.getItem(this.key));
      return {
        seen: Array.isArray(parsed?.seen) ? parsed.seen : [],
        stars: Number(parsed?.stars) || 0,
      };
    } catch {
      return { seen: [], stars: 0 };
    }
  }
  markSeen(letter) {
    if (!this.state.seen.includes(letter)) this.state.seen.push(letter);
    this.save();
  }
  celebrate() {
    this.state.stars += 1;
    this.save();
  }
  save() {
    try {
      localStorage.setItem(this.key, JSON.stringify(this.state));
    } catch {
      /* Keep learning usable when storage is disabled. */
    }
  }
  get percent() {
    return Math.round((this.state.seen.length / this.total) * 100);
  }
}
