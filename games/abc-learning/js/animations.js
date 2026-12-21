export function animateMerge(button) {
  button.classList.remove("syllable-join");
  void button.offsetWidth;
  button.classList.add("syllable-join");
}

export function animateTouch(button) {
  button.classList.remove("tile-wiggle");
  void button.offsetWidth;
  button.classList.add("tile-wiggle");
}
