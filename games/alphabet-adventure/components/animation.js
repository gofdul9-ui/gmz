export function confetti(container) {
  const colors = ["#ffbd73", "#fd83ac", "#a682f5", "#70cdb4", "#76baf4"];
  for (let i = 0; i < 18; i += 1) {
    const piece = document.createElement("i");
    piece.className = "confetti-piece";
    piece.style.setProperty("--x", `${Math.random() * 100}%`);
    piece.style.setProperty("--delay", `${Math.random() * 240}ms`);
    piece.style.setProperty("--color", colors[i % colors.length]);
    container.append(piece);
    window.setTimeout(() => piece.remove(), 1500);
  }
}
export function animatePicture(element) {
  element.classList.remove("picture-pop");
  void element.offsetWidth;
  element.classList.add("picture-pop");
}
