export class Navigation {
  constructor({ onMode, onPrevious, onNext }) {
    this.onMode = onMode;
    document
      .querySelectorAll("[data-mode]")
      .forEach((button) =>
        button.addEventListener("click", () =>
          this.onMode(button.dataset.mode),
        ),
      );
    document
      .querySelector('[data-action="previous"]')
      ?.addEventListener("click", onPrevious);
    document
      .querySelector('[data-action="next"]')
      ?.addEventListener("click", onNext);
    document
      .querySelector('[data-action="home"]')
      ?.addEventListener("click", () => {
        window.location.href = "../../index.html";
      });
    const stage = document.querySelector(".learning-stage");
    let startX = 0;
    stage?.addEventListener(
      "touchstart",
      (event) => {
        startX = event.changedTouches[0].clientX;
      },
      { passive: true },
    );
    stage?.addEventListener(
      "touchend",
      (event) => {
        const delta = event.changedTouches[0].clientX - startX;
        if (Math.abs(delta) > 65) delta < 0 ? onNext() : onPrevious();
      },
      { passive: true },
    );
  }
  setMode(mode) {
    document.querySelectorAll("[data-mode]").forEach((button) => {
      const selected = button.dataset.mode === mode;
      button.classList.toggle("is-active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }
}
