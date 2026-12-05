"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { MotionConfig } from "motion/react";
import { useEffect, type ReactNode } from "react";
import { setLenis } from "@/lib/scroll";

/**
 * - Lenis: soft, inertia-based smooth scrolling (up and down), also for #anchor links.
 * - MotionConfig: honour the visitor's OS "reduce motion" setting across every animation.
 */
export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({
      lerp: 0.085, // lower = softer / floatier glide
      wheelMultiplier: 0.9,
      smoothWheel: true,
      autoRaf: true,
      anchors: { offset: -110, duration: 1.4 }, // land below the sticky navbar
    });
    setLenis(lenis);
    return () => {
      setLenis(null);
      lenis.destroy();
    };
  }, []);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
