(() => {
  "use strict";
  const one = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const menu = one(".menu");
  const header = one(".header");
  function menuState(open) {
    header.classList.toggle("expanded", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menu.addEventListener("click", () => menuState(!header.classList.contains("expanded")));
  document.addEventListener("click", (ev) => {
    if (!menu.contains(ev.target)) menuState(false);
  });
  document.addEventListener("focusin", (ev) => {
    if (!header.contains(ev.target)) menuState(false);
  });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && header.classList.contains("expanded")) {
      menuState(false);
      menu.focus();
    }
  });
  const films = all("[data-film]");
  const shades = all("[data-vlt]");
  const toggle = one("#toggle");
  const distinct = one("#varies");
  const state = { film: "standard", vlt: 35, original: false };

  function update() {
    distinct.dataset.vlt = state.film === "ceramic" ? "55" : "50";
    distinct.textContent = distinct.dataset.vlt + "%";
    if (state.vlt === 50 || state.vlt === 55) state.vlt = Number(distinct.dataset.vlt);
    films.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.film === state.film)));
    shades.forEach(b => b.setAttribute("aria-pressed", String(!state.original && Number(b.dataset.vlt) === state.vlt)));
    const name = state.film === "ceramic" ? "Ceramic" : "Standard";
    one("#percent").textContent = state.original ? "Original" : state.vlt + "%";
    one("#filmName").textContent = state.original ? "No added film" : name + " film";
    toggle.setAttribute("aria-pressed", String(state.original));
    one("#toggle span").textContent = state.original ? "Show tint" : "See original";
    // The overlay illustrates relative darkness. Glass and ambient light vary.
    one("#tint").style.opacity = state.original ? 0 : Math.pow(1 - state.vlt / 100, 0.83);
  }
  function setFilm(film) {
    state.film = film;
    state.original = false;
    update();
  }
  all("[data-show-film]").forEach(a => a.addEventListener("click", () => setFilm(a.dataset.showFilm)));
  films.forEach(b => b.addEventListener("click", () => setFilm(b.dataset.film)));
  shades.forEach(b => b.addEventListener("click", () => {
    state.original = false;
    state.vlt = Number(b.dataset.vlt);
    update();
  }));
  toggle.addEventListener("click", () => {
    state.original = !state.original;
    update();
  });
  update();
})();
