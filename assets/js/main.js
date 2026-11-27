/* CRP showcase - progressive enhancement, no dependencies */
(() => {
  "use strict";

  document.body.classList.add("has-js");

  const header = document.querySelector(".site-header");
  const progress = document.querySelector(".scroll-progress");
  const toggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector(".main-nav");
  const dialog = document.querySelector("#interest-dialog");
  const interestButton = document.querySelector("#interest-button");
  const year = document.querySelector("#current-year");

  if (year) year.textContent = String(new Date().getFullYear());

  // Keep the mobile menu accessible to keyboard and assistive technology.
  function setMenuOpen(open) {
    if (!toggle || !navigation) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    navigation.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    if (header) header.classList.toggle("menu-visible", open);
  }

  if (toggle && navigation) {
    toggle.addEventListener("click", () => {
      setMenuOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    navigation.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 920) setMenuOpen(false);
    });
  }

  // Subtle sticky header feedback and reading progress.
  let frameRequested = false;
  function refreshScrollState() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (header) header.classList.toggle("scrolled", scrollTop > 24);
    if (progress) progress.style.width = Math.min(100, Math.max(0, 100 * scrollTop / max)) + "%";
    frameRequested = false;
  }
  window.addEventListener("scroll", () => {
    if (frameRequested) return;
    frameRequested = true;
    window.requestAnimationFrame(refreshScrollState);
  }, { passive: true });
  refreshScrollState();

  // Reveal elements gracefully when motion is allowed.
  const revealItems = Array.from(document.querySelectorAll(".reveal"));
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealItems.forEach((element) => element.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -35px 0px", threshold: .08 });
    revealItems.forEach((element) => observer.observe(element));
  }

  // The mediathèque presents future editorial directions, not published articles.
  const filters = Array.from(document.querySelectorAll(".filter-button"));
  const cards = Array.from(document.querySelectorAll(".resource-card"));

  filters.forEach((filter) => {
    filter.addEventListener("click", () => {
      const selected = filter.dataset.filter;
      filters.forEach((button) => {
        const active = button === filter;
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
      });

      cards.forEach((card) => {
        const matches = selected === "all" || card.dataset.category === selected;
        card.hidden = !matches;
        if (matches) card.classList.add("is-visible");
      });
    });
  });

  // One open FAQ at a time, with native <details> semantics.
  const faqItems = Array.from(document.querySelectorAll(".faq-item"));
  faqItems.forEach((item) => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item) other.open = false;
      });
    });
  });

  // No fake contact form: the dialog explicitly states that a contact channel
  // is not yet available. Replace this with a real route after approval.
  if (interestButton && dialog) {
    interestButton.addEventListener("click", () => {
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    });

    dialog.addEventListener("click", (event) => {
      const bounds = dialog.getBoundingClientRect();
      const outside = event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom;
      if (outside) dialog.close();
    });
  }
})();
