"use client";

import Image from "next/image";
import { animate, motion, useInView, useScroll, useTransform } from "motion/react";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  EASE,
  ImageReveal,
  Reveal,
  ScalePanel,
  SplitWords,
  Spotlight,
  Stagger,
  StaggerItem,
  itemFromLeft,
  itemFromRight,
  itemScale,
  passThrough,
  trackSpotlight,
} from "./motion";
import { CheckLine, Feature, IconTile, PrimaryButton, SectionHeading, SectionTag, cx } from "./ui";
import { HeroWaves } from "./HeroWaves";
import { useI18n } from "@/i18n/I18nProvider";
import { MARKETPLACES, MarketplaceWordmark } from "./Marketplaces";

/*
 * Compact phone layouts: icon boxes sit two to a row or side by side instead of one per screen,
 * and step/info cards are shorter. Off unless the sections are wrapped in <CompactMobile> (the home
 * page does). Only affects screens below 640px (max-sm).
 */
const CompactCtx = createContext(false);
export function CompactMobile({ children }: { children: ReactNode }) {
  return <CompactCtx.Provider value>{children}</CompactCtx.Provider>;
}
const useCompact = () => useContext(CompactCtx);
const SMALL_TILE = "max-sm:h-[44px] max-sm:w-[48px] max-sm:rounded-[13px] max-sm:[&>img]:w-[24px]!";

/** Slide-in variants that follow the reading direction: "start" is the left in English, the right in Arabic. */
function useSides() {
  const { dir } = useI18n();
  return dir === "rtl" ? { fromStart: itemFromRight, fromEnd: itemFromLeft } : { fromStart: itemFromLeft, fromEnd: itemFromRight };
}

/* ------------------------------------------------------------------ */
/* Shared section header                                               */
/* ------------------------------------------------------------------ */

function Header({
  tag,
  title,
  text,
  tone = "dark",
  titleMax,
  textMax,
  gapTag = 33,
  gapText = 12,
  textClass,
}: {
  tag: string;
  title: string;
  text: string;
  tone?: "dark" | "light";
  titleMax: number;
  textMax: number;
  gapTag?: number;
  gapText?: number;
  textClass?: string;
}) {
  return (
    <Stagger className="flex flex-col items-center text-center" stagger={0.12}>
      <StaggerItem>
        <SectionTag tone={tone === "dark" ? "dark" : "light"}>{tag}</SectionTag>
      </StaggerItem>
      <StaggerItem className="w-full" variants={passThrough}>
        <div style={{ marginTop: gapTag }} className="mx-auto">
          <SectionHeading tone={tone} className="mx-auto">
            <span className="mx-auto block" style={{ maxWidth: titleMax }}>
              <SplitWords text={title} />
            </span>
          </SectionHeading>
        </div>
      </StaggerItem>
      <StaggerItem>
        <p
          className={cx(
            "mx-auto text-base leading-[23.5px]",
            tone === "dark" ? "text-muted" : "text-white",
            textClass,
          )}
          style={{ maxWidth: textMax, marginTop: gapText }}
        >
          {text}
        </p>
      </StaggerItem>
    </Stagger>
  );
}

/** Soft mint glow orbs drifting behind dark-panel content (reference: blurred glow orbs + drift). */
function GlowOrbs() {
  return (
    <>
      <span
        aria-hidden
        className="animate-orb pointer-events-none absolute -top-[260px] -left-[220px] -z-10 size-[640px] rounded-full [background:radial-gradient(closest-side,rgba(109,249,186,0.16),transparent)]"
      />
      <span
        aria-hidden
        className="animate-orb pointer-events-none absolute -right-[240px] -bottom-[280px] -z-10 size-[700px] rounded-full [animation-delay:-11s] [background:radial-gradient(closest-side,rgba(109,249,186,0.12),transparent)]"
      />
    </>
  );
}

/* ------------------------------------------------------------------ */
/* 01 — Live order integration                                         */
/* ------------------------------------------------------------------ */

const ORDER_ICONS = [
  { icon: "/figma/orders/radio.svg", size: 29, textWidth: 213 },
  { icon: "/figma/orders/bell.svg", size: 36, textWidth: undefined },
  { icon: "/figma/orders/devices.svg", size: 32, textWidth: 230 },
  { icon: "/figma/orders/work-order.svg", size: 36, textWidth: undefined },
];

export function LiveOrders() {
  const { t } = useI18n();
  const compact = useCompact();
  const { fromEnd } = useSides();
  const feature = (i: number) => (
    <StaggerItem variants={fromEnd}>
      <Feature compact={compact} icon={ORDER_ICONS[i].icon} iconSize={ORDER_ICONS[i].size} title={t.orders.features[i].title} text={t.orders.features[i].text} textWidth={ORDER_ICONS[i].textWidth} />
    </StaggerItem>
  );
  return (
    <section id="orders" className="scroll-mt-28 px-4 pt-24 lg:pt-[141px]">
      <Header
        tag={t.orders.tag}
        title={t.orders.title}
        text={t.orders.text}
        titleMax={642}
        textMax={558}
      />

      <ScalePanel className="relative mx-auto mt-[25px] max-w-[1340px] overflow-hidden rounded-[14px] border border-[#dfdfdf] bg-teal min-[1380px]:h-[492px]">
        <ImageReveal className="relative aspect-[718/492] w-full min-[1380px]:absolute min-[1380px]:top-0 min-[1380px]:start-[0.52%] min-[1380px]:h-full min-[1380px]:w-[53.59%]">
          <Image src="/figma/orders/live-order-queue.png" alt={t.orders.alt} fill quality={90} sizes="(min-width:1380px) 720px, 100vw" className="object-contain" />
        </ImageReveal>

        <Stagger className={cx("grid gap-6 p-6 sm:grid-cols-2 min-[1380px]:absolute min-[1380px]:inset-0 min-[1380px]:block min-[1380px]:p-0", compact && "max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:gap-y-7 max-sm:p-5")} stagger={0.15}>
          <div className="flex flex-col gap-6 min-[1380px]:absolute min-[1380px]:top-[44px] min-[1380px]:start-[59.7%] min-[1380px]:gap-[148px]">
            {feature(0)}
            {feature(1)}
          </div>
          <div className="flex flex-col gap-6 min-[1380px]:absolute min-[1380px]:top-[145px] min-[1380px]:start-[73.95%] min-[1380px]:gap-[162px]">
            {feature(2)}
            {feature(3)}
          </div>
        </Stagger>
      </ScalePanel>

      <Reveal className="mt-[46px]" y={12}>
        <CheckLine>{t.orders.check}</CheckLine>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 02 — Stock & price control                                          */
/* ------------------------------------------------------------------ */

const STOCK_ICONS = [
  { icon: "/figma/stock/send.svg", size: 35, textWidth: 219 },
  { icon: "/figma/stock/calendar.svg", size: 36, textWidth: undefined },
  { icon: "/figma/stock/tags.svg", size: 35, textWidth: undefined },
  { icon: "/figma/stock/spreadsheet.svg", size: 39, textWidth: undefined },
];

export function StockPrice() {
  const { t } = useI18n();
  const compact = useCompact();
  const { fromStart, fromEnd } = useSides();
  const feature = (i: number) => (
    <StaggerItem variants={i < 2 ? fromStart : fromEnd}>
      <Feature compact={compact} icon={STOCK_ICONS[i].icon} iconSize={STOCK_ICONS[i].size} title={t.stock.features[i].title} text={t.stock.features[i].text} textWidth={STOCK_ICONS[i].textWidth} />
    </StaggerItem>
  );
  return (
    <section id="stock" className="scroll-mt-28 px-0 pt-[52px] sm:px-2">
      <ScalePanel className="relative mx-auto max-w-[1451px] overflow-hidden rounded-[20px] bg-teal px-4 pt-[69px] pb-[132px]">
        <GlowOrbs />
        <Header
          tone="light"
          tag={t.stock.tag}
          title={t.stock.title}
          text={t.stock.text}
          titleMax={701}
          textMax={600}
          gapTag={41}
          gapText={16}
        />

        <div className="mx-auto mt-[50px] flex max-w-[1340px] flex-col items-center gap-10 min-[1380px]:flex-row min-[1380px]:gap-[35px]">
          <Stagger className={cx("grid w-full gap-6 sm:grid-cols-2 min-[1380px]:flex min-[1380px]:w-[313px] min-[1380px]:shrink-0 min-[1380px]:flex-col min-[1380px]:gap-[210px]", compact && "max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:gap-y-7")} stagger={0.2}>
            {feature(0)}
            {feature(1)}
          </Stagger>

          <ImageReveal className="relative aspect-[668/581] w-full max-w-[668px] shrink-0 overflow-hidden rounded-[14px] border border-[#dfdfdf] bg-gradient-to-b from-[#3e8d92] to-[#6c726f]">
            <Image src="/figma/stock/inventory-pricing.png" alt={t.stock.alt} fill quality={90} sizes="(min-width:700px) 668px, 100vw" />
          </ImageReveal>

          <Stagger className={cx("grid w-full gap-6 sm:grid-cols-2 min-[1380px]:flex min-[1380px]:w-[288px] min-[1380px]:shrink-0 min-[1380px]:flex-col min-[1380px]:gap-[210px]", compact && "max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:gap-y-7")} stagger={0.2}>
            {feature(2)}
            {feature(3)}
          </Stagger>
        </div>

        {/* Figma keeps this line transparent (2199:422) — kept for screen readers only. */}
        <p className="sr-only">{t.stock.srOnly}</p>
      </ScalePanel>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 03 — Detailed analytics & reports                                   */
/* ------------------------------------------------------------------ */

const ANALYTICS_FEATURES = [
  { icon: "/figma/analytics/chart-line.svg", size: 35, pos: "min-[1380px]:start-[72.7%] min-[1380px]:top-[156px]" },
  { icon: "/figma/analytics/trophy.svg", size: 32, pos: "min-[1380px]:start-[56.9%] min-[1380px]:top-[253px]" },
  { icon: "/figma/analytics/package-x.svg", size: 38, pos: "min-[1380px]:start-[72.6%] min-[1380px]:top-[353px]" },
  { icon: "/figma/analytics/spreadsheet.svg", size: 39, pos: "min-[1380px]:start-[57.35%] min-[1380px]:top-[474px]", pale: true },
];

export function Analytics() {
  const { t } = useI18n();
  const compact = useCompact();
  const { fromEnd } = useSides();
  return (
    <section id="analytics" className="scroll-mt-28 px-4 pt-24 lg:pt-[95px]">
      <Header
        tag={t.analytics.tag}
        title={t.analytics.title}
        text={t.analytics.text}
        titleMax={721}
        textMax={510}
        gapText={30}
        textClass="!text-black"
      />

      <ScalePanel className="relative mx-auto mt-[42px] max-w-[1341px] overflow-hidden rounded-[14px] bg-teal min-[1380px]:h-[619px]">
        <ImageReveal className="relative m-3 aspect-[2758/2282] min-[1380px]:absolute min-[1380px]:top-[2.13%] min-[1380px]:start-[1.3%] min-[1380px]:m-0 min-[1380px]:h-[95.66%] min-[1380px]:w-[51.86%] min-[1380px]:aspect-auto">
          <Image src="/figma/analytics/sales-performance.png" alt={t.analytics.alt} fill quality={90} sizes="(min-width:1380px) 700px, 100vw" className="object-contain" />
        </ImageReveal>

        <Stagger className={cx("grid gap-6 p-6 sm:grid-cols-2 min-[1380px]:absolute min-[1380px]:inset-0 min-[1380px]:block min-[1380px]:p-0", compact && "max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:gap-y-7 max-sm:p-5")} stagger={0.12}>
          <StaggerItem variants={fromEnd} className="min-[1380px]:absolute min-[1380px]:top-[58px] min-[1380px]:start-[56.67%]">
            <div className={cx("group flex text-white", compact ? "flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4" : "items-center gap-4")}>
              <Image src="/figma/analytics/channels-tile.svg" alt="" width={78} height={70} className="shrink-0 max-sm:w-[58px] transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-3" />
              <div className="flex max-w-[213px] flex-col gap-[5px]">
                <p className={cx("font-semibold", compact ? "text-[15px] leading-5 sm:text-lg sm:leading-[23.5px] sm:whitespace-nowrap" : "text-lg leading-[23.5px] whitespace-nowrap")}>{t.analytics.channels.title}</p>
                <p className="text-xs text-white/90">{t.analytics.channels.text}</p>
              </div>
            </div>
          </StaggerItem>
          {ANALYTICS_FEATURES.map((f, i) => (
            <StaggerItem key={f.icon} variants={fromEnd} className={cx("min-[1380px]:absolute", f.pos)}>
              <Feature compact={compact} icon={f.icon} iconSize={f.size} title={t.analytics.features[i].title} text={t.analytics.features[i].text} pale={f.pale} textWidth={250} />
            </StaggerItem>
          ))}
        </Stagger>
      </ScalePanel>

      <Reveal className="mt-8" y={12}>
        <CheckLine>{t.analytics.check}</CheckLine>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Connected operations (ERP)                                          */
/* ------------------------------------------------------------------ */

const glassCard =
  "relative overflow-hidden rounded-[12px] border-[3px] border-white [background-image:linear-gradient(188deg,#004145_32.557%,#ffffff_248.34%)]";

function FlowArrows({ compact }: { compact?: boolean }) {
  return (
    <span
      aria-hidden
      className={cx(
        "block shrink-0",
        compact ? "size-[18px] rtl:-scale-x-100 sm:size-[38px]" : "size-[38px] rotate-90 sm:rotate-0 sm:rtl:-scale-x-100",
      )}
    >
      <span className="animate-nudge block">
        <Image src="/figma/erp/arrows.svg" alt="" width={38} height={38} className="size-full" />
      </span>
    </span>
  );
}

const ERP_NODES = [
  { icon: "/figma/erp/database.svg", size: 37 },
  { icon: "/figma/erp/workflow.svg", size: 38 },
  { icon: "/figma/erp/store.svg", size: 41 },
];

const ERP_FEATURES = [
  { icon: "/figma/erp/database.svg", size: 37 },
  { icon: "/figma/erp/refresh.svg", size: 40 },
  { icon: "/figma/erp/store.svg", size: 41 },
  { icon: "/figma/erp/coins.svg", size: 43 },
  { icon: "/figma/erp/spreadsheet.svg", size: 39 },
];

export function Erp() {
  const { t } = useI18n();
  const compact = useCompact();
  return (
    <section id="erp" className="scroll-mt-28 px-0 pt-24 sm:px-2 lg:pt-[97px]">
      <ScalePanel className="relative mx-auto max-w-[1447px] overflow-hidden rounded-[20px] bg-teal px-4 pt-[71px] pb-16">
        <GlowOrbs />
        <Header
          tone="light"
          tag={t.erp.tag}
          title={t.erp.title}
          text={t.erp.text}
          titleMax={776}
          textMax={600}
          gapTag={47}
          gapText={46}
        />

        <Stagger className={cx("mx-auto mt-16 flex flex-col items-center justify-center gap-[33px] sm:flex-row lg:mt-[85px]", compact && "max-sm:mt-12 max-sm:flex-row max-sm:gap-1.5")} stagger={0.18}>
          {ERP_NODES.map((n, i) => (
            <div key={n.icon} className="contents">
              <StaggerItem variants={itemScale}>
                <div
                  onMouseMove={trackSpotlight}
                  className={cx(glassCard, compact && "max-sm:size-[104px] max-sm:gap-2.5 max-sm:border-2", "group flex size-[220px] flex-col items-center justify-center gap-10 transition-transform duration-500 hover:-translate-y-1.5 lg:size-[243px]")}
                >
                  {/* data "passes through" each node in turn: ERP → Qorloop → Marketplaces */}
                  <span
                    aria-hidden
                    className="animate-node-glow pointer-events-none absolute inset-0 rounded-[9px] opacity-0 shadow-[inset_0_0_0_2px_rgba(109,249,186,0.9),inset_0_0_42px_rgba(109,249,186,0.35)]"
                    style={{ animationDelay: `${i * 0.6}s` }}
                  />
                  <Spotlight color="rgba(109,249,186,0.2)" size={260} />
                  <IconTile src={n.icon} size={n.size} className={cx("relative", compact && SMALL_TILE)} />
                  <div className={cx("relative flex flex-col items-center gap-3 text-center text-white", compact && "max-sm:gap-0.5 max-sm:px-1")}>
                    <p className={cx("font-heading text-[23px] font-extrabold", compact && "max-sm:text-[14px]")}>{t.erp.nodes[i].title}</p>
                    <p className={cx("font-heading text-base font-medium whitespace-nowrap", compact && "max-sm:text-[9.5px] max-sm:leading-tight max-sm:whitespace-normal")}>{t.erp.nodes[i].sub}</p>
                  </div>
                </div>
              </StaggerItem>
              {i < ERP_NODES.length - 1 && (
                <StaggerItem>
                  <FlowArrows compact={compact} />
                </StaggerItem>
              )}
            </div>
          ))}
        </Stagger>

        <Reveal className="mt-[52px]" y={10}>
          <p className="text-center text-xs font-medium text-white">
            {t.erp.strip}
          </p>
        </Reveal>

        <Stagger className={cx("mx-auto mt-[50px] grid max-w-[1082px] gap-x-[141px] gap-y-[52px] md:grid-cols-2 md:ps-[13px]", compact && "max-sm:grid-cols-2 max-sm:gap-x-4 max-sm:gap-y-7 max-sm:gap-y-8")} stagger={0.1}>
          {ERP_FEATURES.map((f, i) => (
            <StaggerItem key={f.icon}>
              <Feature compact={compact} icon={f.icon} iconSize={f.size} title={t.erp.features[i].title} text={t.erp.features[i].text} textWidth={440} />
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className="mt-16 lg:mt-[70px]" y={10}>
          <p className="text-center text-sm font-semibold text-white">
            {t.erp.closing}
          </p>
        </Reveal>
      </ScalePanel>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Steps — Simple from day one                                         */
/* ------------------------------------------------------------------ */

function StepNumber({ n, compact }: { n: number; compact?: boolean }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, n, { duration: 0.9, ease: EASE, onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, n]);
  return (
    <p ref={ref} className={cx("font-heading text-[92px] leading-[80px] font-extrabold tracking-[0.8px] text-teal tabular-nums", compact && "max-sm:w-[58px] max-sm:shrink-0 max-sm:text-[46px] max-sm:leading-none")}>
      {String(v).padStart(2, "0")}
    </p>
  );
}

function InfoCard({ top, title, text, gap = 8, compact }: { top: React.ReactNode; title: string; text: string; gap?: number; compact?: boolean }) {
  return (
    <div
      onMouseMove={trackSpotlight}
      className={cx(compact && "max-sm:h-auto! max-sm:px-4 max-sm:py-4", "group relative flex h-[284px] w-full flex-col justify-center overflow-hidden rounded-[20px] border border-teal bg-white px-3 transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-2 hover:shadow-[0_24px_50px_-20px_rgba(0,65,69,0.45)]")}
    >
      {/* mint glow that follows the cursor */}
      <Spotlight color="rgba(109,249,186,0.32)" />
      <div className={cx("relative mx-auto flex w-full max-w-[388px] flex-col gap-[70px]", compact && "max-sm:flex-row max-sm:items-center max-sm:gap-4")}>
        {top}
        <div className="flex flex-col" style={{ gap }}>
          <p className={cx("font-heading text-[26px] leading-[33px] font-extrabold text-teal", compact && "max-sm:text-[19px] max-sm:leading-6")}>{title}</p>
          <p className={cx("max-w-[365px] text-base text-black", compact && "max-sm:text-[13.5px] max-sm:leading-5")}>{text}</p>
        </div>
      </div>
    </div>
  );
}

export function Steps() {
  const { t } = useI18n();
  const compact = useCompact();
  return (
    <section id="how" className="scroll-mt-28 px-4 pt-24 lg:pt-[91px]">
      <Header
        tag={t.steps.tag}
        title={t.steps.title}
        text={t.steps.text}
        titleMax={766}
        textMax={500}
        gapText={23}
      />
      <Stagger className={cx("mx-auto mt-16 grid max-w-[1340px] gap-6 md:grid-cols-3 lg:mt-[93px] lg:gap-[52px]", compact && "max-sm:mt-10 max-sm:gap-3")} stagger={0.15}>
        {t.steps.items.map((s, i) => (
          <StaggerItem key={i}>
            <InfoCard compact={compact} top={<StepNumber n={i + 1} compact={compact} />} title={s.title} text={s.text} />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Ecosystem — Work with the tools you already use                     */
/* ------------------------------------------------------------------ */

const ECO = [
  { icon: "/figma/eco/cart.svg", size: 39 },
  { icon: "/figma/eco/database.svg", size: 37 },
  { icon: "/figma/eco/spreadsheet.svg", size: 39 },
  { icon: "/figma/eco/cloud-upload.svg", size: 32 },
];

/** `logos`: show the marketplaces' own logos (preview, waiting for logo approval). */
export function Ecosystem({ logos }: { logos?: boolean } = {}) {
  const { t } = useI18n();
  const compact = useCompact();
  return (
    <section className="px-0 pt-24 sm:px-2 lg:pt-[117px]">
      <ScalePanel className="relative mx-auto max-w-[1447px] overflow-hidden rounded-[20px] bg-teal px-4 pt-[71px] pb-16 lg:pb-[70px]">
        <GlowOrbs />
        <Header
          tone="light"
          tag={t.eco.tag}
          title={t.eco.title}
          text={t.eco.text}
          titleMax={666}
          textMax={406}
          gapTag={17}
          gapText={8}
        />
        {logos ? (
          <EcosystemLogos />
        ) : (
        <Stagger className={cx("mx-auto mt-14 grid max-w-[1224px] grid-cols-1 justify-items-center gap-8 sm:grid-cols-2 lg:mt-[60px] lg:grid-cols-4 lg:gap-[84px]", compact && "max-sm:mt-10 max-sm:grid-cols-2 max-sm:justify-items-stretch max-sm:gap-3")} stagger={0.12}>
          {ECO.map((c, i) => (
            <StaggerItem key={c.icon} variants={itemScale}>
              <div
                onMouseMove={trackSpotlight}
                style={{ ["--float" as string]: "-6px", ["--float-dur" as string]: "4s", ["--float-delay" as string]: `${i * -0.9}s` }}
                className={cx(glassCard, "animate-float group flex h-[216px] w-[243px] flex-col items-center justify-center gap-10 transition-shadow duration-500 hover:shadow-[0_0_40px_-6px_rgba(109,249,186,0.6)]", compact && "max-sm:h-[140px] max-sm:w-full max-sm:gap-4")}
              >
                <Spotlight color="rgba(109,249,186,0.2)" size={260} />
                <IconTile src={c.icon} size={c.size} className={cx("relative", compact && SMALL_TILE)} />
                <p className={cx("relative font-heading text-xl font-extrabold whitespace-nowrap text-white", compact && "max-sm:px-2 max-sm:text-center max-sm:text-[15px] max-sm:leading-5 max-sm:whitespace-normal")}>{t.eco.items[i]}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        )}
        <Reveal className="mt-14 lg:mt-[62px]" y={10}>
          <p className="text-center text-sm font-medium text-white">{t.eco.soon}</p>
        </Reveal>
      </ScalePanel>
    </section>
  );
}

/** Ecosystem tiles with the marketplaces' own logos, then ERP, Excel and file drop. 2 / 3 / 6 per row. */
function EcosystemLogos() {
  const { t } = useI18n();
  const tiles = [
    // official wordmarks on a white plate, so the red and purple logos stay legible on teal
    ...MARKETPLACES.map((m) => ({
      key: m.id,
      visual: (
        <span className="flex h-[64px] w-[124px] items-center justify-center rounded-[14px] bg-white px-3 shadow-[0_8px_20px_-10px_rgba(0,0,0,0.5)] sm:h-[72px] sm:w-[140px]">
          <MarketplaceWordmark m={m} className="h-[38px] w-full sm:h-[42px]" />
        </span>
      ),
      label: null,
      ltr: true,
    })),
    ...ECO.slice(1).map((c, i) => ({
      key: c.icon,
      visual: <IconTile src={c.icon} size={c.size} className="relative max-sm:h-[56px] max-sm:w-[62px] max-sm:[&>img]:w-[30px]!" />,
      label: t.eco.items[i + 1],
      ltr: false,
    })),
  ];
  return (
    <Stagger className="mx-auto mt-12 grid max-w-[1224px] grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:mt-[60px] lg:grid-cols-6" stagger={0.08}>
      {tiles.map((tile, i) => (
        <StaggerItem key={tile.key} variants={itemScale}>
          <div
            onMouseMove={trackSpotlight}
            style={{ ["--float" as string]: "-5px", ["--float-dur" as string]: "4s", ["--float-delay" as string]: `${i * -0.7}s` }}
            className={cx(glassCard, "animate-float group flex h-[148px] w-full flex-col items-center justify-center gap-4 transition-shadow duration-500 hover:shadow-[0_0_40px_-6px_rgba(109,249,186,0.6)] sm:h-[190px]")}
          >
            <Spotlight color="rgba(109,249,186,0.2)" size={220} />
            <span className="relative transition-transform duration-500 ease-out-expo group-hover:scale-105">{tile.visual}</span>
            {tile.label && (
              <p dir={tile.ltr ? "ltr" : undefined} className="relative px-2 text-center font-heading text-[15px] leading-5 font-extrabold text-white sm:text-lg">
                {tile.label}
              </p>
            )}
          </div>
        </StaggerItem>
      ))}
    </Stagger>
  );
}

/* ------------------------------------------------------------------ */
/* Who it's for                                                        */
/* ------------------------------------------------------------------ */

const WHO = [
  { icon: "/figma/who/restaurant.svg", size: 39 },
  { icon: "/figma/who/grocery.svg", size: 39 },
  { icon: "/figma/who/store.svg", size: 44 },
];

export function WhoItsFor() {
  const { t } = useI18n();
  const compact = useCompact();
  return (
    <section id="who" className="scroll-mt-28 px-4 pt-24 lg:pt-[110px]">
      <Header
        tag={t.who.tag}
        title={t.who.title}
        text={t.who.text}
        titleMax={766}
        textMax={500}
        gapText={23}
      />
      <Stagger className={cx("mx-auto mt-14 grid max-w-[1340px] gap-6 md:grid-cols-3 lg:mt-[71px] lg:gap-[52px]", compact && "max-sm:mt-10 max-sm:gap-3")} stagger={0.15}>
        {WHO.map((w, i) => (
          <StaggerItem key={w.icon}>
            <InfoCard compact={compact} top={<IconTile src={w.icon} size={w.size} className={compact ? SMALL_TILE : undefined} />} title={t.who.items[i].title} text={t.who.items[i].text} gap={12} />
          </StaggerItem>
        ))}
      </Stagger>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* CTA                                                                  */
/* ------------------------------------------------------------------ */

export function Cta() {
  const { t } = useI18n();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const bgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.15, 1.05, 1.15]);

  return (
    <section id="demo" className="scroll-mt-28 px-0 pt-24 sm:px-2 lg:pt-[154px]">
      <ScalePanel className="mx-auto max-w-[1445px]" from={0.92}>
        <div ref={ref} className="relative flex min-h-[582px] items-center justify-center overflow-hidden rounded-[20px] bg-teal px-4 py-20">
          <motion.div aria-hidden style={{ y: bgY, scale: bgScale }} className="absolute inset-0">
            {/* same code-drawn waves as the hero */}
            <HeroWaves className="absolute inset-0 size-full" />
          </motion.div>
          <Stagger className="relative flex max-w-[778px] flex-col items-center text-center" stagger={0.12}>
            <StaggerItem>
              <SectionTag tone="light">{t.cta.tag}</SectionTag>
            </StaggerItem>
            <StaggerItem className="mt-[33px]" variants={passThrough}>
              <SectionHeading tone="light" className="mx-auto max-w-[681px]">
                <SplitWords text={t.cta.title} />
              </SectionHeading>
            </StaggerItem>
            <StaggerItem className="mt-[23px]">
              <p className="max-w-[609px] font-jakarta text-[17px] leading-[28.5px] text-white sm:text-[19px]">
                {t.cta.text}
              </p>
            </StaggerItem>
            <StaggerItem className="mt-[47px] flex flex-wrap items-center justify-center gap-3">
              <PrimaryButton className="!text-black" />
              <a
                href="https://wa.me/"
                className="inline-flex h-12 w-[206px] items-center justify-center rounded-[10px] border border-teal bg-white font-jakarta text-sm font-bold text-teal transition-shadow duration-300 hover:shadow-[0_8px_24px_-12px_rgba(255,255,255,0.55)]"
              >
                {t.cta.whatsapp}
              </a>
            </StaggerItem>
          </Stagger>
        </div>
      </ScalePanel>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                               */
/* ------------------------------------------------------------------ */

export function Footer() {
  const { t, lp } = useI18n();
  return (
    <footer className="px-4 pt-20 lg:pt-24">
      {/* brand block + three evenly spread link columns; columns sit in a 2/3-up grid below lg */}
      <Reveal className="mx-auto grid max-w-[1340px] gap-12 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))] lg:gap-10">
        <div className="flex flex-col items-start gap-5">
          <div className="flex h-[73px] w-[204px] items-center rounded-[10px] bg-teal p-2">
            <div className="relative h-[51px] w-[181px] overflow-hidden">
              <Image src="/figma/footer/logo.png" alt="Qorloop" width={720} height={228} className="absolute top-[-3.92%] left-0 h-[107.84%] w-full max-w-none" />
            </div>
          </div>
          <p className="max-w-[300px] font-jakarta text-[15px] leading-6 font-medium text-[#232323]">
            {t.footer.tagline}
          </p>
          <PrimaryButton />
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:contents">
          {t.footer.columns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="lg:pt-2">
              <p className="font-jakarta text-lg leading-6 font-extrabold text-forest">{col.title}</p>
              <ul className="mt-3 flex flex-col gap-0 lg:mt-5 lg:gap-3.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <a href={lp(l.href)} className="inline-block py-2 font-jakarta text-[15px] leading-6 text-[#3a3a3a] transition-colors hover:text-forest lg:py-0">
                      {l.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </Reveal>

      <div className="mx-auto mt-14 flex max-w-[1340px] flex-col items-center justify-between gap-2 border-t border-[#dedede] py-6 text-center sm:flex-row sm:text-start lg:mt-16">
        <p className="font-jakarta text-[13px] leading-5 text-[#4a4a4a]">{t.footer.rights}</p>
        <p className="font-jakarta text-[13px] leading-5 text-[#4a4a4a]">
          <span className="font-semibold text-forest">{t.builtIn}</span> {t.builtFor}
        </p>
      </div>
    </footer>
  );
}
