"use client";

import Image from "next/image";
import { Stagger, StaggerItem, itemScale } from "./motion";
import { SectionTag, cx } from "./ui";
import { useI18n } from "@/i18n/I18nProvider";

/*
 * Marketplaces Qorloop connects to. Brand names stay in Latin script in every language.
 * TODO: confirm the list (Phase 1 integrations only) and get approval to use these logos.
 * Then save the official app icons as /public/logos/<id>.svg and set `logo` below. Until then,
 * Snoonu and Rafeeq show a stand-in tile in the colour from the Figma file.
 */
export const MARKETPLACES = [
  { id: "talabat", name: "Talabat", logo: "/figma/hero/talabat.svg", color: "#F05D24" },
  { id: "snoonu", name: "Snoonu", logo: null, color: "#FF0400" },
  { id: "rafeeq", name: "Rafeeq", logo: null, color: "#00D000" },
] as const;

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
              <div className="group relative flex h-full flex-col items-center gap-3 rounded-[18px] border border-[#e3ebe7] bg-white px-2 py-5 shadow-[0_18px_40px_-28px_rgba(0,65,69,0.45)] transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-1.5 hover:shadow-[0_28px_50px_-26px_rgba(0,65,69,0.55)] sm:py-7 lg:flex-row lg:justify-center lg:gap-5 lg:px-6">
                <MarketplaceLogo m={m} size={56} className="transition-transform duration-500 group-hover:scale-105 sm:size-[72px]!" />
                <div className="flex flex-col items-center gap-1.5 lg:items-start">
                  <p className="font-heading text-[17px] font-extrabold text-ink sm:text-[24px]" dir="ltr">
                    {m.name}
                  </p>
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
