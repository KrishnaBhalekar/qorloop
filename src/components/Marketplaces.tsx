"use client";

import Image from "next/image";
import { Stagger, StaggerItem, itemScale } from "./motion";
import { SectionTag, cx } from "./ui";
import { useI18n } from "@/i18n/I18nProvider";

/*
 * Marketplaces Qorloop connects to. Brand names stay in Latin script in every language.
 * Logos in /public/logos, all official:
 *  - <id>-wordmark.svg: the wordmark from each company's own website (talabat.com, snoonu.com, gorafeeq.com)
 *  - <id>.png: the app icon from the Qatar App Store (used where only a small square fits)
 * TODO: confirm the list (Phase 1 integrations only) and permission to show these logos.
 * `logo: null` falls back to a tile in the brand colour with the name on it.
 */
type Wordmark = { src: string; w: number; h: number };
export const MARKETPLACES: readonly { id: string; name: string; logo: string | null; color: string; wordmark: Wordmark }[] = [
  { id: "talabat", name: "Talabat", logo: "/logos/talabat.png", color: "#FF5A00", wordmark: { src: "/logos/talabat-wordmark.svg", w: 224, h: 76 } },
  { id: "snoonu", name: "Snoonu", logo: "/logos/snoonu.png", color: "#DA0219", wordmark: { src: "/logos/snoonu-wordmark.svg", w: 163, h: 34 } },
  { id: "rafeeq", name: "Rafeeq", logo: "/logos/rafeeq.png", color: "#7C1CDA", wordmark: { src: "/logos/rafeeq-wordmark.svg", w: 1097, h: 389 } },
];

export type Marketplace = (typeof MARKETPLACES)[number];

/** A marketplace's app icon (or its stand-in tile), as a rounded square of `size` px. */
export function MarketplaceLogo({ m, size, className }: { m: Marketplace; size: number; className?: string }) {
  if (m.logo) {
    return (
      <Image
        src={m.logo}
        alt={m.name}
        width={size}
        height={size}
        className={cx("shrink-0 rounded-[22%]", className)}
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      role="img"
      aria-label={m.name}
      className={cx("flex shrink-0 items-center justify-center rounded-[22%] font-heading font-extrabold text-white [container-type:inline-size]", className)}
      style={{ width: size, height: size, background: m.color }}
      dir="ltr"
    >
      {/* name scales with the tile */}
      <span className="text-[20cqw]">{m.name.toLowerCase()}</span>
    </span>
  );
}

/**
 * A marketplace's official wordmark, fitted inside the parent box (set its size with className), so
 * wide and tall logos come out optically balanced side by side.
 */
export function MarketplaceWordmark({ m, className }: { m: Marketplace; className?: string }) {
  return (
    <span className={cx("relative block", className)}>
      <Image src={m.wordmark.src} alt={m.name} fill sizes="200px" className="object-contain" />
    </span>
  );
}

/**
 * "Integrates with" strip right under the hero: the marketplace logos big enough to read
 * at a glance, so a visitor who only scrolls still sees what Qorloop connects to.
 */
export function MarketplaceStrip() {
  const { t } = useI18n();
  return (
    <section className="relative z-10 px-4 pt-20 lg:pt-28">
      <Stagger className="mx-auto flex max-w-[1100px] flex-col items-center text-center" stagger={0.1}>
        <StaggerItem>
          <SectionTag>{t.logos.tag}</SectionTag>
        </StaggerItem>
        <StaggerItem>
          <h2 className="mt-5 max-w-[620px] font-heading text-[26px] leading-[1.25] font-extrabold tracking-[-0.6px] text-ink sm:text-[34px]">
            {t.logos.title}
          </h2>
        </StaggerItem>

        <div className="mt-10 grid w-full grid-cols-3 gap-3 sm:gap-6 lg:mt-12">
          {MARKETPLACES.map((m) => (
            <StaggerItem key={m.id} variants={itemScale}>
              <div className="group relative flex h-full flex-col items-center gap-3 rounded-[18px] border border-[#e3ebe7] bg-white px-2 py-5 shadow-[0_18px_40px_-28px_rgba(0,65,69,0.45)] transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1.5 hover:shadow-[0_28px_50px_-26px_rgba(0,65,69,0.55)] sm:py-7 sm:gap-4 lg:px-6">
                <MarketplaceWordmark m={m} className="h-[34px] w-full max-w-[96px] transition-transform duration-500 group-hover:scale-105 sm:h-[52px] sm:max-w-[160px]" />
                <div className="flex flex-col items-center gap-1.5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#effbf5] px-2.5 py-1 text-[11px] font-semibold text-forest sm:text-xs">
                    <span className="relative flex size-2">
                      <span className="absolute inset-0 animate-ping rounded-full bg-live/60" />
                      <span className="relative size-2 rounded-full bg-[#1fb45a]" />
                    </span>
                    {t.logos.connected}
                  </span>
                </div>
              </div>
            </StaggerItem>
          ))}
        </div>

        <StaggerItem>
          <p className="mt-6 rounded-full border border-dashed border-[#b8c6bf] px-4 py-1.5 text-[13px] font-medium text-muted">
            {t.logos.soon}
          </p>
        </StaggerItem>
      </Stagger>
    </section>
  );
}
