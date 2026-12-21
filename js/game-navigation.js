const appRoot = new URL("../", import.meta.url);
const homeUrl = new URL("index.html", appRoot);

const back = document.querySelector("[data-game-back]");
const home = document.querySelector("[data-game-home]");

if (back) {
  back.href = homeUrl.href;
  back.addEventListener("click", (event) => {
    if (!document.referrer) return;
    try {
      const previous = new URL(document.referrer);
      if (
        previous.origin === window.location.origin &&
        previous.pathname.startsWith(appRoot.pathname)
      ) {
        event.preventDefault();
        window.history.back();
      }
    } catch {
      // Keep the home-page fallback if the referrer cannot be parsed.
    }
  });
}

if (home) home.href = homeUrl.href;
