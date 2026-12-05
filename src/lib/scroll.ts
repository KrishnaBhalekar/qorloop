import type Lenis from "lenis";

/*
 * Lenis drives the page's smooth scrolling and overrides window.scrollTo while it runs,
 * so code that scrolls the page goes through it when it is active.
 */
let lenis: Lenis | null = null;

export function setLenis(instance: Lenis | null) {
  lenis = instance;
}

/** Scrolls the page to `y` (smoothly, unless the visitor prefers reduced motion). */
export function scrollPageTo(y: number) {
  if (lenis) {
    lenis.scrollTo(y, { duration: 0.9 });
    return;
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
}
