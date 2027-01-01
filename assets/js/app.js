/* HARAM redesign — home video and page transitions. */
(() => {
  "use strict";
  const video = document.getElementById("hero-video");
  const toggle = document.querySelector(".video-toggle");
  const curtain = document.querySelector(".curtain");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let navigating = false;

  const syncVideoToggle = () => {
    if (!video || !toggle) return;
    const paused = video.paused;
    toggle.setAttribute("aria-pressed", String(paused));
    const label = paused ? "배경 영상 재생" : "배경 영상 일시 정지";
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
  };
  if (video && toggle) {
    video.muted = true;
    video.addEventListener("play", syncVideoToggle);
    video.addEventListener("pause", syncVideoToggle);
    video.addEventListener("error", () => { toggle.hidden = true; });
    if (reducedMotion.matches) video.pause();
    else video.play().catch(syncVideoToggle);
    syncVideoToggle();
    toggle.addEventListener("click", async () => {
      if (video.paused) {
        video.style.visibility = "visible";
        try { await video.play(); } catch { syncVideoToggle(); }
      } else video.pause();
    });
    reducedMotion.addEventListener("change", event => {
      if (event.matches) video.pause();
    });
  }
  if (curtain) {
    const reset = () => {
      navigating = false;
      curtain.classList.remove("is-closing");
    };
    window.addEventListener("pageshow", reset);
    document.querySelectorAll("a[data-curtain]").forEach(link => {
      link.addEventListener("click", event => {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || reducedMotion.matches) return;
        event.preventDefault();
        if (navigating) return;
        navigating = true;
        curtain.classList.add("is-closing");
        window.setTimeout(() => { window.location.assign(link.href); }, 490);
      });
    });
  }
})();
