/**
 * Progressive parallax fallback for browsers without native CSS Scroll-Driven Animations.
 * Browsers supporting animation-timeline: view() and animation-range: entry handle
 * all parallax layers purely on the CSS compositor thread without scroll listeners.
 */
(function () {
  "use strict";

  const supportsScrollDriven =
    typeof CSS !== "undefined" &&
    typeof CSS.supports === "function" &&
    CSS.supports("(animation-timeline: view()) and (animation-range: entry)");

  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (supportsScrollDriven || prefersReducedMotion) {
    return;
  }

  const hero = document.querySelector(".parallax-hero");
  const heroBg = document.querySelector(".parallax-hero__bg");
  const heroRidge = document.querySelector(".parallax-hero__ridge");
  const heroContent = document.querySelector(".parallax-hero__content");

  const band = document.querySelector(".parallax-band");
  const bandBg = document.querySelector(".parallax-band__bg");
  const bandCard = document.querySelector(".parallax-band__card");

  let bandVisible = false;
  let rafPending = false;

  if (band && typeof IntersectionObserver === "function") {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          bandVisible = entry.isIntersecting;
        });
      },
      { threshold: 0 }
    );
    observer.observe(band);
  } else {
    bandVisible = Boolean(band);
  }

  function updateParallax() {
    rafPending = false;

    if (hero && heroBg && heroContent) {
      const heroProgress = Math.min(1, Math.max(0, window.scrollY / 760));
      heroBg.style.transform = `translate3d(0, ${heroProgress * 120}px, 0) scale(${1.12 - heroProgress * 0.08})`;
      if (heroRidge) {
        heroRidge.style.transform = `translate3d(0, ${heroProgress * 56}px, 0)`;
      }
      heroContent.style.transform = `translate3d(0, ${heroProgress * -42}px, 0)`;
      heroContent.style.opacity = String(1 - heroProgress * 0.65);
    }

    if (band && bandVisible && bandBg && bandCard) {
      const rect = band.getBoundingClientRect();
      const total = rect.height + window.innerHeight;
      const progress = Math.min(1, Math.max(0, (window.innerHeight - rect.top) / total));
      const bgShift = -60 + progress * 120;
      const cardShift = 28 - progress * 52;
      bandBg.style.transform = `translate3d(0, ${bgShift}px, 0) scale(1.18)`;
      bandCard.style.transform = `translate3d(0, ${cardShift}px, 0)`;
    }
  }

  function requestTick() {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(updateParallax);
    }
  }

  window.addEventListener("scroll", requestTick, { passive: true });
  window.addEventListener("resize", requestTick, { passive: true });
  updateParallax();
})();
