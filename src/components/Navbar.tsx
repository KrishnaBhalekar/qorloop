"use client";

import Image from "next/image";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useSpring } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { PrimaryButton, cx } from "./ui";
import { EASE } from "./motion";
import { useI18n } from "@/i18n/I18nProvider";
import { LOCALE_COOKIE, LOCALES, localePath, stripLocale, type Locale } from "@/i18n/config";

/** Each language is named in its own language, so a visitor can always find theirs. */
const LANGUAGE_NAMES: Record<Locale, string> = { en: "English", ar: "العربية" };

/** Opens the current page in `l`, keeping the section the visitor was looking at, and remembers the choice. */
function switchTo(l: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${l}; path=/; max-age=31536000; samesite=lax`;
  const { pathname, hash } = window.location;
  // a full load: the page's direction and fonts change with the language
  window.location.assign(localePath(l, stripLocale(pathname)) + hash);
}

export function AnnouncementBar() {
  const { t, lp } = useI18n();
  return (
    <div className="relative z-30 flex min-h-11 items-center justify-center border border-white bg-teal-deep px-4 py-2 text-center text-sm">
      <p>
        <span className="text-white">{t.nav.announcement}</span>{" "}
        <a
          href={lp("/contact")}
          className="font-semibold text-mint-soft underline-offset-4 transition-colors hover:text-mint hover:underline"
        >
          {t.nav.walkthrough}
        </a>
      </p>
    </div>
  );
}

function Logo({ onHome }: { onHome: boolean }) {
  const { t, lp } = useI18n();
  // Figma crops the 3:1 logo PNG inside a 200×55 frame (img 121% tall, -8.19% top).
  return (
    <a href={onHome ? "#" : lp("/")} aria-label={t.nav.home} className="relative block h-[44px] w-[160px] shrink-0 overflow-hidden lg:h-[55px] lg:w-[200px]">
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

/** Globe button with a small menu of languages (desktop). */
function LanguageMenu() {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${t.lang.label}: ${LANGUAGE_NAMES[locale]}`}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 text-sm font-semibold text-white transition-colors hover:text-mint"
      >
        <Image src="/figma/globe.svg" alt="" width={20} height={20} className="size-5 p-[1.66px]" />
        {t.lang.current}
        <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden className={cx("transition-transform duration-300", open && "rotate-180")}>
          <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </svg>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.2, ease: EASE }}
            className="absolute end-0 top-[calc(100%+12px)] z-50 w-44 origin-top overflow-hidden rounded-xl bg-white p-1.5 shadow-[0_18px_40px_-12px_rgba(0,30,30,0.45)] ring-1 ring-black/5"
          >
            {LOCALES.map((l) => (
              <li key={l} role="none">
                <button
                  type="button"
                  role="menuitemradio"
                  aria-checked={l === locale}
                  lang={l}
                  onClick={() => (l === locale ? setOpen(false) : switchTo(l))}
                  className={cx(
                    "flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-start text-sm font-semibold transition-colors",
                    l === locale ? "bg-[#effbf5] text-forest" : "text-ink hover:bg-[#f4f8f6]",
                  )}
                >
                  {LANGUAGE_NAMES[l]}
                  {l === locale && (
                    <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
                      <path d="M3 8.5l3.2 3.2L13 5" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Navbar({ onHome = true }: { onHome?: boolean }) {
  const { t, locale } = useI18n();
  // off the home page the section anchors live on the home page, so they get its path
  const links = t.nav.links.map((l) => ({ ...l, href: onHome ? l.href : localePath(locale, "/" + l.href) }));
  const other = LOCALES.find((l) => l !== locale)!;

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
        className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] origin-left bg-gradient-to-r from-mint via-mint-soft to-line rtl:origin-right rtl:bg-gradient-to-l"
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
          <Logo onHome={onHome} />
          <ul className="hidden items-center gap-[27px] xl:flex">
            {links.map((l) => (
              <li key={l.href}>
                <a href={l.href} className="group relative text-sm font-semibold text-white">
                  {l.label}
                  <span className="absolute start-0 -bottom-1 h-px w-full origin-left scale-x-0 bg-mint transition-transform duration-300 group-hover:scale-x-100 rtl:origin-right" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="hidden items-center gap-[30px] lg:flex">
          <LanguageMenu />
          <div className="flex items-center gap-[18px]">
            <a href="#login" className="text-sm font-semibold text-white transition-colors hover:text-mint">
              {t.nav.login}
            </a>
            <PrimaryButton />
          </div>
        </div>

        <button
          aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="relative flex size-11 items-center justify-center rounded-xl text-white xl:hidden lg:ms-6"
        >
          <span className="sr-only">{t.nav.menu}</span>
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
              {links.map((l) => (
                <li key={l.href}>
                  <a href={l.href} onClick={() => setOpen(false)} className="text-base font-semibold text-white">
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-white/10 pt-5 lg:hidden">
              <a href="#login" className="text-sm font-semibold text-white">
                {t.nav.login}
              </a>
              <button
                type="button"
                lang={other}
                onClick={() => switchTo(other)}
                className="flex items-center gap-1.5 text-sm font-semibold text-white"
              >
                <Image src="/figma/globe.svg" alt="" width={20} height={20} className="size-5 p-[1.66px]" />
                {LANGUAGE_NAMES[other]}
              </button>
              <PrimaryButton />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
