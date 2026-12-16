/**
 * Responsive site navigation, header elevation, and progressive reveal controller.
 * Adapts a single semantic <nav> list between a collapsed native popover menu
 * and an inline wide header bar by measuring row overflow without hardcoded breakpoints.
 */
(function () {
  "use strict";

  const header = document.querySelector(".site-header");
  const inner = document.querySelector(".header-inner");
  const menuButton = document.querySelector(".menu-button");
  const siteMenu = document.getElementById("site-menu");

  if (!header || !inner || !menuButton || !siteMenu) {
    return;
  }

  const supportsPopover = Object.hasOwn(HTMLElement.prototype, "popover");
  let lastCollapsedWidth = 0;

  /**
   * Synchronize collapsed vs. inline navigation layout based on natural row width.
   */
  function updateNavigationLayout(forceMeasure) {
    const isCurrentlyWide = header.classList.contains("is-wide");
    const currentWidth = header.clientWidth;

    if (!forceMeasure && !isCurrentlyWide && currentWidth <= lastCollapsedWidth) {
      return;
    }

    const wasOpen = supportsPopover
      ? siteMenu.matches(":popover-open")
      : siteMenu.classList.contains(":popover-open");

    header.classList.add("is-measuring");
    header.classList.add("is-wide");
    siteMenu.removeAttribute("popover");

    const fitsInline = inner.scrollWidth <= inner.clientWidth;

    if (fitsInline) {
      header.classList.add("is-wide");
      siteMenu.classList.remove(":popover-open");
      menuButton.setAttribute("aria-expanded", "false");
    } else {
      header.classList.remove("is-wide");
      siteMenu.setAttribute("popover", "auto");
      lastCollapsedWidth = currentWidth;

      if (wasOpen) {
        if (supportsPopover && typeof siteMenu.showPopover === "function") {
          try {
            siteMenu.showPopover();
          } catch (_err) {
            // Ignore if browser rejects top-layer reopening during resize
          }
        } else {
          siteMenu.classList.add(":popover-open");
          menuButton.setAttribute("aria-expanded", "true");
        }
      } else {
        menuButton.setAttribute("aria-expanded", "false");
      }
    }

    requestAnimationFrame(() => {
      header.classList.remove("is-measuring");
    });
  }

  siteMenu.addEventListener("toggle", (event) => {
    const isOpen = event.newState === "open";
    menuButton.setAttribute("aria-expanded", String(isOpen));
  });

  if (!supportsPopover) {
    menuButton.addEventListener("click", () => {
      if (header.classList.contains("is-wide")) return;
      const isOpen = siteMenu.classList.toggle(":popover-open");
      menuButton.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && siteMenu.classList.contains(":popover-open")) {
        siteMenu.classList.remove(":popover-open");
        menuButton.setAttribute("aria-expanded", "false");
        menuButton.focus();
      }
    });
  }

  if (typeof ResizeObserver === "function") {
    const observer = new ResizeObserver(() => updateNavigationLayout(false));
    observer.observe(header);
    observer.observe(siteMenu);
  } else {
    window.addEventListener("resize", () => updateNavigationLayout(true));
  }

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => updateNavigationLayout(true));
  }

  updateNavigationLayout(true);

  // Subtle header elevation once scrolled past the top edge
  function updateScrollState() {
    header.classList.toggle("is-scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", updateScrollState, { passive: true });
  updateScrollState();

  // Progressive scroll-reveal for below-the-fold sections and cards
  const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
  const reducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (revealItems.length && !reducedMotion && typeof IntersectionObserver === "function") {
    document.documentElement.classList.add("has-reveal");
    const viewportHeight = window.innerHeight || 800;

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: "0px 0px 40px 0px" }
    );

    revealItems.forEach((item, index) => {
      const rect = item.getBoundingClientRect();
      if (rect.top < viewportHeight) {
        item.classList.add("is-visible");
      } else {
        item.style.setProperty("--reveal-delay", `${(index % 4) * 55}ms`);
        revealObserver.observe(item);
      }
    });
  }
})();
