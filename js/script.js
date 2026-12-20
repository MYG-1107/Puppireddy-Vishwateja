(() => {
  "use strict";

  const root = document.documentElement;
  const themeToggle = document.getElementById("theme-toggle");
  const menuToggle = document.getElementById("menu-toggle");
  const siteNav = document.getElementById("site-nav");
  const yearElement = document.getElementById("current-year");
  const mediaQuery = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;

  function applyTheme(theme, persist = false) {
    const nextTheme = theme === "dark" ? "dark" : "light";
    root.setAttribute("data-theme", nextTheme);
    if (themeToggle) {
      const label = nextTheme === "dark" ? "Switch to light theme" : "Switch to dark theme";
      themeToggle.setAttribute("aria-label", label);
      themeToggle.setAttribute("title", label);
    }
    if (persist) {
      try {
        window.localStorage.setItem("portfolio-theme", nextTheme);
      } catch (error) {
        // The site remains usable when browser storage is unavailable.
      }
    }
  }

  let savedTheme = null;
  try {
    savedTheme = window.localStorage.getItem("portfolio-theme");
  } catch (error) {
    savedTheme = null;
  }
  applyTheme(savedTheme || (mediaQuery && mediaQuery.matches ? "dark" : "light"));

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const current = root.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark", true);
    });
  }

  if (mediaQuery && typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", (event) => {
      let hasSavedChoice = false;
      try {
        hasSavedChoice = Boolean(window.localStorage.getItem("portfolio-theme"));
      } catch (error) {
        hasSavedChoice = false;
      }
      if (!hasSavedChoice) applyTheme(event.matches ? "dark" : "light");
    });
  }

  function closeMenu() {
    if (!siteNav || !menuToggle) return;
    siteNav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  }

  if (menuToggle && siteNav) {
    menuToggle.addEventListener("click", () => {
      const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
      siteNav.classList.toggle("is-open", !isOpen);
      menuToggle.setAttribute("aria-expanded", String(!isOpen));
      menuToggle.setAttribute("aria-label", isOpen ? "Open navigation" : "Close navigation");
    });

    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", (event) => {
      if (!siteNav.classList.contains("is-open")) return;
      if (!siteNav.contains(event.target) && !menuToggle.contains(event.target)) closeMenu();
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) closeMenu();
    });
  }

  if (yearElement) yearElement.textContent = String(new Date().getFullYear());

  // Accessible category filters for the standalone project directory.
  const projectFilters = document.querySelectorAll("[data-filter]");
  const projectCards = document.querySelectorAll("[data-category]");
  const projectCount = document.getElementById("project-count");

  if (projectFilters.length && projectCards.length) {
    const updateProjectFilter = (filter) => {
      let visible = 0;
      projectCards.forEach((card) => {
        const matches = filter === "all" || card.dataset.category === filter;
        card.classList.toggle("is-hidden", !matches);
        if (matches) visible += 1;
      });
      if (projectCount) {
        projectCount.textContent = visible === 1 ? "Showing 1 project" : `Showing ${visible} projects`;
      }
    };

    projectFilters.forEach((button) => {
      button.addEventListener("click", () => {
        const filter = button.dataset.filter || "all";
        projectFilters.forEach((item) => {
          item.setAttribute("aria-pressed", String(item === button));
        });
        updateProjectFilter(filter);
      });
    });
    updateProjectFilter("all");
  }
})();
