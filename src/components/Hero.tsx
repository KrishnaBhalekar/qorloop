"use client";

import Image from "next/image";
import { motion, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { useCallback, useLayoutEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { EASE } from "./motion";
import { PrimaryButton, SecondaryButton } from "./ui";
import { HeroDemo } from "./HeroDemo";
import { HeroFlowDemo } from "./HeroFlowDemo";
import { HeroPhoneDemo } from "./HeroPhoneDemo";
import { HeroWaves } from "./HeroWaves";
import { useI18n } from "@/i18n/I18nProvider";

/**
 * Dark teal wave backdrop. Figma: image fill at x-113 y44, 1666×1269, fading to white at the bottom.
 * Drawn in code (HeroWaves SVG) so it stays sharp at any size.
 */
export function HeroBackground() {
  // Ends 40px above the dashboard's bottom edge (Figma: 1353 − 40 = 1313 at 1440px). Measured so it adapts on mobile.
  const [h, setH] = useState(1313);
  useLayoutEffect(() => {
    const el = document.getElementById("hero-demo");
    if (!el) return;
    const measure = () => setH(el.getBoundingClientRect().bottom + window.scrollY - 40);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Waves drift slower than the page (depth) as you scroll down, and glide back on scroll up.
  const { scrollY } = useScroll();
  const waveY = useTransform(scrollY, [0, 900], [0, 140]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden" style={{ height: h }}>
      <div className="absolute inset-x-0 top-0 h-full bg-[#eafff7]" />
      <motion.div
        initial={{ scale: 1.08, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1.6, ease: EASE }}
        style={{ y: waveY }}
        className="absolute top-[44px] left-1/2 h-[1269px] w-[max(1666px,116%)] -translate-x-1/2"
      >
        {/* slow drift of the light waves (CSS, runs on the GPU) */}
        <div className="animate-drift absolute inset-0">
          <HeroWaves className="absolute inset-0 size-full" />
        </div>
      </motion.div>
      {/* white fade behind the lower half of the dashboard (Figma Frame 189 / Ellipse 15) */}
      <div className="absolute inset-x-0 bottom-0 h-[240px] bg-gradient-to-b from-transparent via-white/75 to-white" />
    </div>
  );
}

const word = {
  hidden: { opacity: 0, y: 40, filter: "blur(12px)" },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.9, ease: EASE, delay: 0.25 + i * 0.08 },
  }),
};

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 24, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { duration: 0.8, ease: EASE, delay },
});

/* ---------- Floating notification chips around the dashboard (desktop) ---------- */

function Chip({
  className,
  delay,
  from,
  floatDelay = 0,
  children,
}: {
  className: string;
  delay: number;
  from: "left" | "right";
  floatDelay?: number;
  children: ReactNode;
}) {
  return (
    <motion.div
      className={`pointer-events-none absolute z-20 hidden xl:block ${className}`}
      // transform string (not x/scale) so this runs as a browser animation the demo's Pause can freeze
      initial={{ opacity: 0, transform: `translateX(${from === "left" ? -40 : 40}px) scale(0.9)`, filter: "blur(6px)" }}
      animate={{ opacity: 1, transform: "translateX(0px) scale(1)", filter: "blur(0px)" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
    >
      <div
        style={{ ["--float" as string]: "-10px", ["--float-delay" as string]: `${-floatDelay}s` }}
        className="animate-float flex items-center gap-3 rounded-2xl border border-white/70 bg-white/95 py-2.5 pr-4 pl-2.5 shadow-[0_18px_40px_-14px_rgba(0,48,48,0.45)]"
      >
        {children}
      </div>
    </motion.div>
  );
}

function FloatingChips() {
  return (
    <>
      <Chip className="top-[150px] -left-[118px]" delay={1.7} from="left">
        <span className="relative flex size-10 items-center justify-center rounded-xl bg-forest">
          <span className="absolute -top-1 -right-1 flex size-3">
            <span className="absolute inset-0 animate-ping rounded-full bg-live/70" />
            <span className="relative size-3 rounded-full border-2 border-white bg-live" />
          </span>
          <Image src="/figma/orders/bell.svg" alt="" width={22} height={22} className="brightness-0 invert" />
        </span>
        <span className="flex flex-col">
          <span className="text-[13px] font-semibold text-black">New order · Talabat</span>
          <span className="text-[11px] text-[#6e6e6e]">#1049 · QAR 64 · just now</span>
        </span>
      </Chip>

      <Chip className="top-[300px] -right-[112px]" delay={2} from="right" floatDelay={1.2}>
        <Image src="/figma/check-circle.svg" alt="" width={34} height={34} className="size-9" />
        <span className="flex flex-col">
          <span className="text-[13px] font-semibold text-black">Stock synced</span>
          <span className="text-[11px] text-[#6e6e6e]">Talabat · Snoonu · Rafeeq</span>
        </span>
      </Chip>

      <Chip className="top-[500px] -left-[86px]" delay={2.3} from="left" floatDelay={2.4}>
        <span className="flex size-10 items-center justify-center rounded-xl bg-mint">
          <Image src="/figma/analytics/chart-line.svg" alt="" width={24} height={24} />
        </span>
        <span className="flex flex-col">
          <span className="text-[13px] font-semibold text-black">
            Sales this week <span className="text-[#1d7a37]">+12.8%</span>
          </span>
          <span className="text-[11px] text-[#6e6e6e]">QAR 42.8k across all channels</span>
        </span>
      </Chip>
    </>
  );
}

/** `variant="flow"` = preview demo (/preview). It carries its own toasts, so the floating chips are dropped. */
export function Hero({ variant = "classic" }: { variant?: "classic" | "flow" } = {}) {
  const { t } = useI18n();
  const HEADLINE_1 = t.hero.line1.split(" ");
  const HEADLINE_2 = t.hero.line2.split(" ");
  const demoRef = useRef<HTMLDivElement>(null);

  // 1) Dashboard grows slightly and rises as it scrolls into view (flat: no 3D tilt).
  const { scrollYProgress } = useScroll({ target: demoRef, offset: ["start 1.15", "start 0.75"] });
  const scale = useTransform(scrollYProgress, [0, 1], [0.9, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [60, 0]);

  // 2) Hero copy softly drifts up and fades while scrolling down (and returns on scroll up).
  const { scrollY } = useScroll();
  const copyY = useTransform(scrollY, [0, 600], [0, -70]);
  const copyOpacity = useTransform(scrollY, [0, 520], [1, 0.35]);

  // 3) Soft cursor spotlight on the dashboard (no tilt). Switched off while the demo is paused.
  const pausedRef = useRef(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const glowX = useTransform(mx, [-0.5, 0.5], ["0%", "100%"]);
  const glowY = useTransform(my, [-0.5, 0.5], ["0%", "100%"]);
  const glowOpacity = useSpring(0, { stiffness: 120, damping: 20 });
  const spotlight = useTransform(
    () => `radial-gradient(520px circle at ${glowX.get()} ${glowY.get()}, rgba(109,249,186,0.18), transparent 60%)`,
  );

  const onPausedChange = useCallback(
    (p: boolean) => {
      pausedRef.current = p;
      if (p) glowOpacity.set(0);
    },
    [glowOpacity],
  );

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (pausedRef.current || window.matchMedia("(pointer: coarse)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
    glowOpacity.set(1);
  };
  const onLeave = () => glowOpacity.set(0);

  return (
    <section className="relative z-10 px-4 pt-10 lg:pt-[51px]">
      <motion.div style={{ y: copyY, opacity: copyOpacity }} className="mx-auto flex max-w-[915px] flex-col items-center text-center">
        <motion.span
          {...fadeUp(0.1)}
          className="inline-flex h-9 items-center gap-2.5 rounded-full bg-white px-[29px] text-[15px] font-medium text-btn-ink sm:text-base"
        >
          <span className="relative flex size-[10.63px]">
            <span className="absolute inset-0 animate-ping rounded-full bg-btn-ink/40" />
            <span className="relative size-[10.63px] rounded-full bg-btn-ink" />
          </span>
          {t.hero.badge}
        </motion.span>

        <h1 className="mt-[18px] font-heading text-[40px] leading-[1.15] tracking-[-0.64px] text-white sm:text-[52px] lg:text-[64px] lg:leading-[80px]">
          <span className="block font-bold">
            {HEADLINE_1.map((w, i) => (
              <motion.span key={i} custom={i} variants={word} initial="hidden" animate="show" className="inline-block whitespace-pre">
                {w}{i < HEADLINE_1.length - 1 ? " " : ""}
              </motion.span>
            ))}
          </span>
          <span className="block font-extrabold text-mint">
            {HEADLINE_2.map((w, i) => (
              <motion.span
                key={i}
                custom={i + HEADLINE_1.length}
                variants={word}
                initial="hidden"
                animate="show"
                className="text-shine inline-block whitespace-pre"
              >
                {w}{i < HEADLINE_2.length - 1 ? " " : ""}
              </motion.span>
            ))}
          </span>
        </h1>

        <motion.p
          {...fadeUp(0.75)}
          className="mt-[19px] max-w-[430px] text-sm leading-[22px] font-medium tracking-[-0.14px] text-body-light"
        >
          {t.hero.text}
        </motion.p>

        <motion.div {...fadeUp(0.9)} className="mt-[41px] flex flex-wrap items-center justify-center gap-[26px]">
          <PrimaryButton />
          <SecondaryButton href="#how">{t.hero.howItWorks}</SecondaryButton>
        </motion.div>

        <motion.p {...fadeUp(1.05)} className="mt-[22px] text-sm font-semibold text-white">
          <span className="text-mint">{t.builtIn}</span> <span className="font-normal">{t.builtFor}</span>
        </motion.p>
      </motion.div>

      {/* Dashboard demo — Figma Frame 14, 1054×715, 38px below the hero copy */}
      <div
        ref={demoRef}
        id="hero-demo"
        // the demo shows the product screen (English UI, laid out left to right) in every language
        dir="ltr"
        lang="en"
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        className="relative mx-auto mt-[38px] max-w-[1054px]"
      >
        {/* soft dark shadow ellipse under the window (Figma Ellipse 17) */}
        <div aria-hidden className="absolute -bottom-6 left-1/2 h-14 w-[86%] -translate-x-1/2 rounded-[50%] bg-[#01494a] opacity-60 blur-[40px]" />
        <motion.div
          style={{ scale, y, transformOrigin: "50% 0%" }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, ease: EASE, delay: 0.9 }}
          className="relative"
        >
          {variant === "flow" ? (
            <>
              {/* phones get a readable portrait version; the wide scene would shrink to a third */}
              <div className="max-sm:hidden">
                <HeroFlowDemo onPausedChange={onPausedChange} />
              </div>
              <div className="sm:hidden">
                <HeroPhoneDemo />
              </div>
            </>
          ) : (
            <HeroDemo onPausedChange={onPausedChange} />
          )}
          {/* cursor spotlight */}
          <motion.div
            aria-hidden
            className="pointer-events-none absolute inset-0 rounded-2xl"
            style={{ background: spotlight, opacity: glowOpacity }}
          />
        </motion.div>
        {variant === "classic" && <FloatingChips />}
      </div>
    </section>
  );
}
