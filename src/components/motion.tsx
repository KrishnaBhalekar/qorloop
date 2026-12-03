"use client";

import { motion, useScroll, useSpring, useTransform, type Variants } from "motion/react";
import { Fragment, useRef, type MouseEvent, type ReactNode } from "react";

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Fade + rise + un-blur when scrolled into view (Framer-site style entrance). */
export function Reveal({
  children,
  className,
  delay = 0,
  y = 28,
  blur = 8,
  duration = 0.8,
  amount = 0.3,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  blur?: number;
  duration?: number;
  amount?: number;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y, filter: `blur(${blur}px)` }}
      whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      viewport={{ once: true, amount }}
      transition={{ duration, ease: EASE, delay }}
    >
      {children}
    </motion.div>
  );
}

const container: Variants = {
  hidden: {},
  show: (stagger: number = 0.1) => ({ transition: { staggerChildren: stagger } }),
};

/* Entrance presets, modelled on the reference site's appear effects (translateY 40px, small blur, scale 0.9). */
export const itemUp: Variants = {
  hidden: { opacity: 0, y: 40, filter: "blur(5px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE } },
};

export const itemFromLeft: Variants = {
  hidden: { opacity: 0, x: -40, filter: "blur(5px)" },
  show: { opacity: 1, x: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE } },
};

export const itemFromRight: Variants = {
  hidden: { opacity: 0, x: 40, filter: "blur(5px)" },
  show: { opacity: 1, x: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE } },
};

export const itemScale: Variants = {
  hidden: { opacity: 0, scale: 0.9, y: 40 },
  show: { opacity: 1, scale: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};

/** Lets variant labels pass through to nested children without animating the wrapper itself. */
export const passThrough: Variants = { hidden: {}, show: {} };

/** Parent that staggers its <StaggerItem> children when it enters the viewport. */
export function Stagger({
  children,
  className,
  stagger = 0.1,
  amount = 0.25,
}: {
  children: ReactNode;
  className?: string;
  stagger?: number;
  amount?: number;
}) {
  return (
    <motion.div
      className={className}
      variants={container}
      custom={stagger}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
  variants = itemUp,
}: {
  children: ReactNode;
  className?: string;
  variants?: Variants;
}) {
  return (
    <motion.div className={className} variants={variants}>
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Word-by-word heading reveal                                          */
/* ------------------------------------------------------------------ */

const wordUp: Variants = {
  hidden: { opacity: 0, y: "0.5em", filter: "blur(8px)" },
  show: (delay: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.75, ease: EASE, delay },
  }),
};

/**
 * Splits text into words that rise and un-blur one after another. Must sit inside a
 * variant parent (Stagger or a whileInView motion element) that switches hidden → show.
 * The spaces stay outside the inline-block words, so line wrapping matches plain text exactly.
 */
export function SplitWords({ text, delay = 0, stagger = 0.045 }: { text: string; delay?: number; stagger?: number }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((w, i) => (
        <Fragment key={i}>
          <motion.span className="inline-block" variants={wordUp} custom={delay + i * stagger}>
            {w}
          </motion.span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Clip-path image reveal                                               */
/* ------------------------------------------------------------------ */

/**
 * Product screenshots open up from an inset rounded window while the image settles
 * from a slight zoom. Uses clip-path, opacity and transform, which the browser can animate cheaply.
 */
export function ImageReveal({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ clipPath: "inset(9% 9% 9% 9% round 24px)", opacity: 0 }}
      whileInView={{ clipPath: "inset(0% 0% 0% 0% round 0px)", opacity: 1, transitionEnd: { clipPath: "none" } }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.1, ease: EASE, opacity: { duration: 0.5 } }}
    >
      <motion.div
        className="absolute inset-0"
        initial={{ transform: "scale(1.1)" }}
        whileInView={{ transform: "scale(1)" }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 1.4, ease: EASE }}
      >
        {children}
      </motion.div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Scroll-linked panel scale                                            */
/* ------------------------------------------------------------------ */

/**
 * Large panels grow from 94% to full size as they scroll into view, and shrink back
 * when scrolled away upward. Promoted to its own GPU layer, so scaling never repaints the content.
 */
export function ScalePanel({
  children,
  className,
  id,
  from = 0.94,
}: {
  children: ReactNode;
  className?: string;
  id?: string;
  from?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.45"] });
  const scale = useTransform(scrollYProgress, [0, 1], [from, 1]);
  return (
    <motion.div ref={ref} id={id} style={{ scale }} className={`will-change-transform ${className ?? ""}`}>
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Magnetic hover (buttons drift toward the cursor)                     */
/* ------------------------------------------------------------------ */

export function Magnetic({ children, strength = 0.22 }: { children: ReactNode; strength?: number }) {
  const x = useSpring(0, { stiffness: 220, damping: 16, mass: 0.4 });
  const y = useSpring(0, { stiffness: 220, damping: 16, mass: 0.4 });
  return (
    <motion.div
      className="inline-flex"
      style={{ x, y }}
      onMouseMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
      }}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Cursor spotlight                                                     */
/* ------------------------------------------------------------------ */

/** Writes the cursor position to CSS variables on the card. It never triggers a React render. */
export function trackSpotlight(e: MouseEvent<HTMLElement>) {
  const el = e.currentTarget;
  const r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
}

/** Soft radial glow that follows the cursor inside a `group` card. */
export function Spotlight({ color, size }: { color?: string; size?: number }) {
  return (
    <span
      aria-hidden
      className="spotlight pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
      style={{
        ...(color ? { ["--spot-color" as string]: color } : {}),
        ...(size ? { ["--spot-size" as string]: `${size}px` } : {}),
      }}
    />
  );
}
