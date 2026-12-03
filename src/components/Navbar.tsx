"use client";

import Image from "next/image";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useState } from "react";
import { PrimaryButton, cx } from "./ui";
import { EASE } from "./motion";

const LINKS = [
  { label: "Orders", href: "#orders" },
  { label: "Stock & pricing", href: "#stock" },
  { label: "Analytics", href: "#analytics" },
  { label: "ERP integration", href: "#erp" },
  { label: "Who it’s for", href: "#who" },
];

export function AnnouncementBar() {
  return (
    <div className="relative z-30 flex min-h-11 items-center justify-center border border-white bg-teal-deep px-4 py-2 text-center text-sm">
      <p>
        <span className="text-white">Phase 1 is live for early partners in Qatar.</span>{" "}
        <a
          href="#demo"
          className="font-semibold text-mint-soft underline-offset-4 transition-colors hover:text-mint hover:underline"
        >
          Book a walkthrough
        </a>
      </p>
    </div>
  );
}

function Logo() {
  // Figma crops the 3:1 logo PNG inside a 200×55 frame (img 121% tall, -8.19% top).
  return (
    <a href="#" aria-label="Qorloop home" className="relative block h-[44px] w-[160px] shrink-0 overflow-hidden lg:h-[55px] lg:w-[200px]">
      <Image
        src="/figma/logo.png"
        alt="Qorloop"
        width={2172}
        height={724}
        priority
        className="absolute top-[-8.19%] left-0 h-[121.17%] w-full max-w-none"
      />
    </a>
  );
}

export function Navbar() {
  const { scrollY, scrollYProgress } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => {
    const next = y > 60;
    if (next !== scrolled) setScrolled(next);
  });
  // thin mint reading-progress line along the top edge
  const progress = useSpring(scrollYProgress, { stiffness: 260, damping: 40, restDelta: 0.001 });

  return (
    <header className="sticky top-0 z-40 px-4 pt-3 lg:px-[46px] lg:pt-[23px]">
      <motion.div
        aria-hidden
        style={{ scaleX: progress }}
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-mint via-mint-soft to-line"
      />
      <motion.nav
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: EASE }}
        className={cx(
          "mx-auto flex max-w-[1347px] items-center justify-between rounded-2xl transition-[background-color,box-shadow,padding] duration-500",
          scrolled
            ? "bg-teal/90 px-4 py-2 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.45)] ring-1 ring-white/10 backdrop-blur-md"
            : "bg-transparent px-0 py-0",
        )}
      >
        <div className="flex items-center gap-[186px]">
          <Logo />
          <ul className="hidden items-center gap-[27px] xl:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="group relative text-sm font-semibold text-white"
                >
                  {l.label}
                  <span className="absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-mint transition-transform duration-300 group-hover:scale-x-100" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="hidden items-center gap-[30px] lg:flex">
          <button className="flex items-center gap-1.5 text-sm font-semibold text-white">
            <Image src="/figma/globe.svg" alt="" width={20} height={20} className="size-5 p-[1.66px]" />
            EN
          </button>
          <div className="flex items-center gap-[18px]">
            <a href="#login" className="text-sm font-semibold text-white transition-colors hover:text-mint">
              Log in
            </a>
            <PrimaryButton />
          </div>
        </div>

        <button
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="relative flex size-11 items-center justify-center rounded-xl text-white xl:hidden lg:ml-6"
        >
          <span className="sr-only">Menu</span>
          <span className="relative block h-3.5 w-6">
            <span className={cx("absolute left-0 h-0.5 w-6 rounded bg-white transition-all duration-300", open ? "top-1.5 rotate-45" : "top-0")} />
            <span className={cx("absolute top-1.5 left-0 h-0.5 w-6 rounded bg-white transition-opacity", open && "opacity-0")} />
            <span className={cx("absolute left-0 h-0.5 w-6 rounded bg-white transition-all duration-300", open ? "top-1.5 -rotate-45" : "top-3")} />
          </span>
        </button>
      </motion.nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -12, filter: "blur(6px)" }}
            transition={{ duration: 0.35, ease: EASE }}
            className="mx-auto mt-2 max-w-[1347px] rounded-2xl bg-teal/95 p-5 ring-1 ring-white/10 backdrop-blur-xl xl:hidden"
          >
            <ul className="flex flex-col gap-4">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={() => setOpen(false)} className="text-base font-semibold text-white">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex items-center gap-4 border-t border-white/10 pt-5 lg:hidden">
              <a href="#login" className="text-sm font-semibold text-white">
                Log in
              </a>
              <PrimaryButton />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
