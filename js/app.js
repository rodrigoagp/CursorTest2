/**
 * Liquid Glass — interactive behaviors
 */

(function () {
  "use strict";

  /* ── Live clock ── */
  function updateClock() {
    const el = document.getElementById("clock");
    if (!el) return;
    const now = new Date();
    el.textContent = now.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: false,
    });
  }
  updateClock();
  setInterval(updateClock, 10000);

  /* ── Theme toggle ── */
  const themeToggle = document.getElementById("theme-toggle");
  const html = document.documentElement;

  function setTheme(theme) {
    html.setAttribute("data-theme", theme);
    if (themeToggle) {
      themeToggle.textContent = theme === "dark" ? "☀" : "🌙";
      themeToggle.setAttribute("aria-label", `Switch to ${theme === "dark" ? "light" : "dark"} mode`);
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = theme === "dark" ? "#0a0a12" : "#e8edf5";
  }

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
      setTheme(next);
    });
  }

  /* ── Toggle switches ── */
  document.querySelectorAll(".glass-toggle").forEach((toggle) => {
    toggle.addEventListener("click", () => {
      const checked = toggle.getAttribute("aria-checked") === "true";
      toggle.setAttribute("aria-checked", String(!checked));
    });
  });

  /* ── Reduce transparency toggle ── */
  const reduceToggle = document.getElementById("reduce-transparency");
  if (reduceToggle) {
    reduceToggle.addEventListener("click", () => {
      const active = reduceToggle.getAttribute("aria-checked") === "true";
      document.body.classList.toggle("reduce-transparency", !active);
    });
  }

  /* ── Segmented control ── */
  document.querySelectorAll(".glass-segmented").forEach((group) => {
    group.querySelectorAll(".glass-segmented__btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        group.querySelectorAll(".glass-segmented__btn").forEach((b) => {
          b.setAttribute("aria-selected", "false");
        });
        btn.setAttribute("aria-selected", "true");
        applyAppearance(btn.dataset.appearance);
      });
    });
  });

  function applyAppearance(mode) {
    const icons = document.querySelectorAll("#app-grid .glass-icon");
    const tints = ["blue", "green", "orange", "pink", "purple", "teal"];

    icons.forEach((icon, i) => {
      icon.className = "glass-icon";
      if (mode === "tinted") {
        icon.classList.add("glass-icon--tinted", `glass-icon--${tints[i % tints.length]}`);
      } else if (mode === "clear") {
        icon.classList.add("glass--clear");
        icon.style.background = "rgba(255,255,255,0.06)";
        icon.style.backdropFilter = "blur(4px)";
      } else {
        icon.classList.add("glass-icon--tinted", `glass-icon--${tints[i % tints.length]}`);
        icon.style.background = "";
        icon.style.backdropFilter = "";
      }
    });
  }

  /* ── Control center icon buttons ── */
  document.querySelectorAll(".module-icon-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const pressed = btn.getAttribute("aria-pressed") === "true";
      btn.setAttribute("aria-pressed", String(!pressed));
    });
  });

  /* ── Subtle parallax on mouse move ── */
  const ambient = document.querySelector(".ambient__mesh");
  const orbs = document.querySelectorAll(".ambient__orb");

  if (ambient && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
    document.addEventListener("mousemove", (e) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 2;
      const y = (e.clientY / window.innerHeight - 0.5) * 2;
      ambient.style.transform = `scale(1.05) translate(${x * 8}px, ${y * 8}px)`;
      orbs.forEach((orb, i) => {
        const factor = (i + 1) * 6;
        orb.style.transform = `translate(${x * factor}px, ${y * factor}px)`;
      });
    });
  }
})();
