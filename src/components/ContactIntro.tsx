"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { EASE } from "./motion";
import { SectionTag } from "./ui";
import { useI18n } from "@/i18n/I18nProvider";
import { fmt } from "@/i18n/config";

/*
 * TODO: replace the "#" placeholders with Qorloop's real profile URLs before going live (an empty href hides that icon).
 */
const SOCIALS: { name: string; href: string; icon: ReactNode }[] = [
  {
    name: "LinkedIn",
    href: "#",
    icon: (
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.75h4V21H3zM9.5 9.75h3.8v1.6h.06c.53-1 1.83-2.05 3.77-2.05 4.03 0 4.77 2.65 4.77 6.1V21h-4v-4.9c0-1.17-.02-2.68-1.63-2.68-1.64 0-1.89 1.28-1.89 2.6V21h-4z" />
    ),
  },
  {
    name: "Instagram",
    href: "#",
    icon: (
      <path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.75a3.05 3.05 0 1 1 0-6.1 3.05 3.05 0 0 1 0 6.1zM17.95 7.1a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21.95 8.2c-.07-1.5-.4-2.83-1.5-3.92S18.03 2.86 16.53 2.8C14.97 2.7 9.03 2.7 7.47 2.8c-1.5.07-2.82.4-3.92 1.5S2.13 6.7 2.05 8.2c-.1 1.56-.1 7.5 0 9.06.07 1.5.4 2.83 1.5 3.92s2.42 1.43 3.92 1.5c1.56.1 7.5.1 9.06 0 1.5-.07 2.83-.4 3.92-1.5s1.43-2.42 1.5-3.92c.1-1.56.1-7.49 0-9.05zm-2.02 10.73a3.2 3.2 0 0 1-1.8 1.8c-1.25.5-4.2.38-5.58.38s-4.34.11-5.58-.38a3.2 3.2 0 0 1-1.8-1.8c-.5-1.25-.38-4.2-.38-5.58s-.11-4.34.38-5.58a3.2 3.2 0 0 1 1.8-1.8c1.25-.5 4.2-.38 5.58-.38s4.34-.11 5.58.38a3.2 3.2 0 0 1 1.8 1.8c.5 1.25.38 4.2.38 5.58s.12 4.34-.38 5.58z" />
    ),
  },
  {
    name: "X",
    href: "#",
    icon: (
      <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.32l4.37 5.78zm-1.08 16.18h1.7L7.4 4.73H5.58z" />
    ),
  },
];

const up = {
  hidden: { opacity: 0, y: 28, filter: "blur(6px)" },
  show: (i: number) => ({ opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: EASE, delay: 0.1 + i * 0.1 } }),
};

/** Tag, headline and intro. On phones it sits above the form; the rest (ContactDetails) goes below it. */
export function ContactHeading({ className }: { className?: string }) {
  const { t } = useI18n();
  return (
    <motion.div initial="hidden" animate="show" className={`flex flex-col text-white ${className ?? ""}`}>
      <motion.div variants={up} custom={0}>
        <SectionTag tone="light">{t.contact.tag}</SectionTag>
      </motion.div>
      <motion.h1 variants={up} custom={1} className="mt-6 font-heading text-[40px] leading-[1.12] font-bold tracking-[-0.6px] sm:text-[52px]">
        {t.contact.titleA}
        <span className="block font-extrabold text-mint">{t.contact.titleB}</span>
      </motion.h1>
      <motion.p variants={up} custom={2} className="mt-5 max-w-[470px] text-base leading-7 text-body-light">
        {t.contact.intro}
      </motion.p>
    </motion.div>
  );
}

/** What happens next, where we are and socials. */
export function ContactDetails({ className }: { className?: string }) {
  const { t } = useI18n();
  const socials = SOCIALS.filter((s) => s.href);
  return (
    <motion.div initial="hidden" animate="show" className={`flex flex-col text-white ${className ?? ""}`}>
      <motion.p variants={up} custom={3} className="text-xs font-bold tracking-[1.5px] text-mint">
        {t.contact.nextTitle}
      </motion.p>
      <ol className="mt-4 flex flex-col gap-3">
        {t.contact.steps.map((s, i) => (
          <motion.li
            key={s.title}
            variants={up}
            custom={4 + i}
            className="flex gap-4 rounded-[14px] border border-white/15 bg-white/[0.06] p-4 backdrop-blur-sm transition-colors duration-300 hover:border-mint/50 hover:bg-white/[0.09]"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-mint font-heading text-sm font-extrabold text-btn-ink">
              {i + 1}
            </span>
            <span>
              <span className="block font-heading text-[17px] font-bold">{s.title}</span>
              <span className="mt-0.5 block text-sm leading-6 text-body-light/90">{s.text}</span>
            </span>
          </motion.li>
        ))}
      </ol>

      <motion.p variants={up} custom={7} className="mt-8 text-sm text-body-light">
        <span className="font-semibold text-mint">{t.builtIn}</span> {t.builtFor}.
      </motion.p>

      {socials.length > 0 && (
        <motion.div variants={up} custom={8} className="mt-6 flex items-center gap-4">
          <span className="text-sm font-semibold">{t.contact.follow}</span>
          <span className="flex gap-2.5">
            {socials.map((s) => (
              <a
                key={s.name}
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={fmt(t.contact.socialOn, { name: s.name })}
                className="flex size-10 items-center justify-center rounded-full border border-white/25 text-white transition-[background-color,color,border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-mint hover:bg-mint hover:text-btn-ink"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  {s.icon}
                </svg>
              </a>
            ))}
          </span>
        </motion.div>
      )}
    </motion.div>
  );
}
