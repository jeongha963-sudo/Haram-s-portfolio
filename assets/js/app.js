/* HARAM redesign — home video and page transitions. */
(() => {
  "use strict";
  const video = document.getElementById("hero-video");
  const toggle = document.querySelector(".video-toggle");
  const curtain = document.querySelector(".curtain");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let navigating = false;

  // Measure the live title so the same ellipse stays aligned at every screen size.
  const title = document.getElementById("hero-heading");
  const orbit = document.querySelector(".title-wrap > .orbit");
  if (title && orbit) {
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    const words = [...title.children];
    const mask = orbit.querySelector("mask");
    const field = orbit.querySelector(".orbit-mask-field");
    const gaps = [...orbit.querySelectorAll(".orbit-letter-gap")];
    const ellipse = orbit.querySelector(".orbit-line");
    const topStar = orbit.querySelector(".orbit-star-top");
    const bottomStar = orbit.querySelector(".orbit-star-bottom");
    const set = (element, attributes) => {
      Object.entries(attributes).forEach(([key, value]) =>
        element.setAttribute(key, String(value)));
    };
    const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
    const updateOrbit = () => {
      const box = title.parentElement.getBoundingClientRect();
      if (!context || !box.width || !box.height || words.length !== 2) return;
      const style = getComputedStyle(title);
      const size = parseFloat(style.fontSize);
      context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
      // Range positions follow the real kerning and letter-spacing in the HTML.
      const rects = words.map(word => {
        const node = word.firstChild;
        const range = document.createRange();
        range.selectNodeContents(word);
        const line = range.getBoundingClientRect();
        const metrics = context.measureText(word.textContent);
        const baseline = line.top + (metrics.fontBoundingBoxAscent ?? size * 1.125);
        range.setStart(node, 0);
        range.setEnd(node, 1);
        const first = range.getBoundingClientRect();
        range.setStart(node, node.length - 1);
        range.setEnd(node, node.length);
        const last = range.getBoundingClientRect();
        const firstInk = context.measureText(node.data[0]);
        const lastInk = context.measureText(node.data[node.length - 1]);
        return {
          left: first.left - firstInk.actualBoundingBoxLeft - box.left,
          right: last.left + lastInk.actualBoundingBoxRight - box.left,
          top: baseline - metrics.actualBoundingBoxAscent - box.top,
          bottom: baseline + metrics.actualBoundingBoxDescent - box.top
        };
      });
      const left = Math.min(...rects.map(r => r.left));
      const right = Math.max(...rects.map(r => r.right));
      const top = Math.min(...rects.map(r => r.top));
      const bottom = Math.max(...rects.map(r => r.bottom));
      const width = right - left;
      const cx = (left + right) / 2;
      const cy = (top + bottom) / 2 + width * .022;
      const rx = width * .61;
      const ry = width * .26;
      const rotation = -14.5;
      const angle = rotation * Math.PI / 180;
      const point = degrees => {
        const t = degrees * Math.PI / 180;
        return {
          x: cx + rx * Math.cos(t) * Math.cos(angle) - ry * Math.sin(t) * Math.sin(angle),
          y: cy + rx * Math.cos(t) * Math.sin(angle) + ry * Math.sin(t) * Math.cos(angle)
        };
      };
      const star = (element, center, radius) => {
        const { x, y } = center;
        const d = [
          [0, -radius], [.23 * radius, -.23 * radius],
          [radius, 0], [.23 * radius, .23 * radius],
          [0, radius], [-.23 * radius, .23 * radius],
          [-radius, 0], [-.23 * radius, -.23 * radius]
        ].map(([dx, dy], i) => `${i ? "L" : "M"}${x + dx} ${y + dy}`).join(" ");
        set(element, { d: d + " Z" });
      };
      set(orbit, { viewBox: `0 0 ${box.width} ${box.height}` });
      // The mask is binary: white keeps the full line, black cuts a precise gap.
      // Cover the complete word-ink envelope so the line cannot show through counters.
      const padding = Math.max(1, size * .014);
      const region = { x: -width, y: -width, width: box.width + 2 * width,
        height: box.height + 2 * width };
      set(mask, region);
      set(field, region);
      rects.forEach((r, i) => set(gaps[i], {
        x: r.left - padding, y: r.top - padding,
        width: r.right - r.left + 2 * padding,
        height: r.bottom - r.top + 2 * padding
      }));
      set(ellipse, { cx, cy, rx, ry, transform: `rotate(${rotation} ${cx} ${cy})` });
      star(topStar, point(-31), clamp(size * .25, 12, 34));
      star(bottomStar, point(157), clamp(size * .13, 6, 17));
      const ellipseBottom = cy + Math.hypot(rx * Math.sin(angle), ry * Math.cos(angle));
      title.closest(".hero-content").style.setProperty("--orbit-overhang",
        `${Math.max(0, ellipseBottom - box.height)}px`);
      orbit.classList.add("is-ready");
    };
    const ready = () => requestAnimationFrame(updateOrbit);
    if (document.fonts) document.fonts.ready.then(ready);
    else ready();
    if ("ResizeObserver" in window) new ResizeObserver(ready).observe(title);
    window.addEventListener("resize", ready, { passive: true });
  }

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

/* MAIN — category filters and scroll-aware navigation. */
(() => {
  "use strict";
  const grid = document.querySelector(".portfolio-grid");
  if (!grid) return;

  const filterButtons = [...grid.querySelectorAll("[data-filter]")];
  const cards = [...grid.querySelectorAll(".work-card[data-category]")];
  const status = document.getElementById("portfolio-status");

  function filterWorks(category) {
    // The grid reflows visible cards so changing a category never leaves gaps.
    grid.classList.toggle("is-filtered", category !== "all");
    filterButtons.forEach(button => {
      const selected = button.dataset.filter === category;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    let visible = 0;
    cards.forEach(card => {
      card.hidden = category !== "all" && card.dataset.category !== category;
      if (!card.hidden) visible++;
    });
    if (status) status.textContent = visible + "개의 작업물";
    // When the result set shrinks, keep the gallery rather than the resume in view.
    if (portfolio && header && portfolio.getBoundingClientRect().top > header.getBoundingClientRect().bottom + 2) {
      portfolio.scrollIntoView({ block: "start", behavior: "instant" });
    }
    scheduleNavigation();
  }

  const portfolio = document.getElementById("portfolio");
  const header = document.querySelector(".site-header");
  const navLinks = [...document.querySelectorAll(".site-nav [data-section]")];
  let scheduled = false;

  function updateNavigation() {
    scheduled = false;
    if (!portfolio || !header) return;
    const threshold = header.getBoundingClientRect().bottom + Math.min(120, innerHeight * .17);
    const active = portfolio.getBoundingClientRect().top <= threshold ? "portfolio" : "about";
    navLinks.forEach(link => {
      const selected = link.dataset.section === active;
      link.classList.toggle("active", selected);
      if (selected) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  function scheduleNavigation() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(updateNavigation);
    }
  }
  filterButtons.forEach(button => button.addEventListener("click", () => filterWorks(button.dataset.filter)));
  window.addEventListener("scroll", scheduleNavigation, { passive: true });
  window.addEventListener("resize", scheduleNavigation, { passive: true });
  window.addEventListener("hashchange", scheduleNavigation);
  window.addEventListener("pageshow", scheduleNavigation);
  window.addEventListener("load", scheduleNavigation);
  if (document.fonts) document.fonts.ready.then(scheduleNavigation);
  updateNavigation();
})();
