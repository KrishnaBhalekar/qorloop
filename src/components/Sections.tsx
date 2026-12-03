"use client";

import Image from "next/image";
import { animate, motion, useInView, useScroll, useTransform } from "motion/react";
import { Fragment, useEffect, useRef, useState } from "react";
import {
  EASE,
  ImageReveal,
  Magnetic,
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

export function LiveOrders() {
  return (
    <section id="orders" className="scroll-mt-28 px-4 pt-24 lg:pt-[141px]">
      <Header
        tag="01 / LIVE ORDER INTEGRATION"
        title="Every marketplace order, live, in one place."
        text="Orders from every marketplace you sell on land in Qorloop the moment the customer pays. Your team sees one queue, not a tablet for every app — so nothing gets missed and every order moves faster."
        titleMax={642}
        textMax={558}
      />

      <ScalePanel className="relative mx-auto mt-[25px] max-w-[1340px] overflow-hidden rounded-[14px] border border-[#dfdfdf] bg-teal min-[1380px]:h-[492px]">
        <ImageReveal className="relative aspect-[718/492] w-full min-[1380px]:absolute min-[1380px]:top-0 min-[1380px]:left-[0.52%] min-[1380px]:h-full min-[1380px]:w-[53.59%]">
          <Image src="/figma/orders/queue.png" alt="Live order queue in Qorloop" fill sizes="(min-width:1280px) 720px, 100vw" className="object-contain" />
        </ImageReveal>

        <Stagger className="grid gap-6 p-6 sm:grid-cols-2 min-[1380px]:absolute min-[1380px]:inset-0 min-[1380px]:block min-[1380px]:p-0" stagger={0.15}>
          <div className="flex flex-col gap-6 min-[1380px]:absolute min-[1380px]:top-[44px] min-[1380px]:left-[59.7%] min-[1380px]:gap-[148px]">
            <StaggerItem variants={itemFromRight}>
              <Feature icon="/figma/orders/radio.svg" iconSize={29} title="Live order feed" text="All platforms in one real-time screen, tagged by marketplace." textWidth={213} />
            </StaggerItem>
            <StaggerItem variants={itemFromRight}>
              <Feature icon="/figma/orders/bell.svg" iconSize={36} title="Never miss an order" text="Sound and on-screen alerts for every new order." />
            </StaggerItem>
          </div>
          <div className="flex flex-col gap-6 min-[1380px]:absolute min-[1380px]:top-[145px] min-[1380px]:left-[73.95%] min-[1380px]:gap-[162px]">
            <StaggerItem variants={itemFromRight}>
              <Feature icon="/figma/orders/devices.svg" iconSize={32} title="No more table juggling" text="One login for the whole team." textWidth={230} />
            </StaggerItem>
            <StaggerItem variants={itemFromRight}>
              <Feature icon="/figma/orders/work-order.svg" iconSize={36} title="Full order details" text="Items, customer notes, payment type and order time in one view." />
            </StaggerItem>
          </div>
        </Stagger>
      </ScalePanel>

      <Reveal className="mt-[46px]" y={12}>
        <CheckLine>Fewer missed orders. Faster handling. Less stress at peak hours.</CheckLine>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 02 — Stock & price control                                          */
/* ------------------------------------------------------------------ */

export function StockPrice() {
  return (
    <section id="stock" className="scroll-mt-28 px-0 pt-[52px] sm:px-2">
      <ScalePanel className="relative mx-auto max-w-[1451px] overflow-hidden rounded-[20px] bg-teal px-4 pt-[69px] pb-[132px]">
        <GlowOrbs />
        <Header
          tone="light"
          tag="02 / STOCK & PRICE CONTROL"
          title="Update stock and prices once. Every marketplace follows."
          text="Change inventory and pricing in Qorloop and it updates on all your marketplaces — daily, from one portal. No logging into each platform, no out-of-stock items still showing online, no price mismatches between apps."
          titleMax={701}
          textMax={600}
          gapTag={41}
          gapText={16}
        />

        <div className="mx-auto mt-[50px] flex max-w-[1340px] flex-col items-center gap-10 min-[1380px]:flex-row min-[1380px]:gap-[35px]">
          <Stagger className="grid w-full gap-6 sm:grid-cols-2 min-[1380px]:flex min-[1380px]:w-[313px] min-[1380px]:shrink-0 min-[1380px]:flex-col min-[1380px]:gap-[210px]" stagger={0.2}>
            <StaggerItem variants={itemFromLeft}>
              <Feature icon="/figma/stock/send.svg" iconSize={35} title="One update, all platforms" text="Stock and price changes pushed to every connected marketplace." textWidth={219} />
            </StaggerItem>
            <StaggerItem variants={itemFromLeft}>
              <Feature icon="/figma/stock/calendar.svg" iconSize={36} title="Daily inventory sync" text="Keep availability accurate every day." />
            </StaggerItem>
          </Stagger>

          <ImageReveal className="relative aspect-[668/581] w-full max-w-[668px] shrink-0 overflow-hidden rounded-[14px] border border-[#dfdfdf] bg-gradient-to-b from-[#3e8d92] to-[#6c726f]">
            <div className="absolute top-[1.63%] left-[-0.11%] h-[98.43%] w-[98.88%]">
              <Image src="/figma/stock/inventory-bg.png" alt="" fill sizes="668px" />
            </div>
            <div className="absolute top-[1.56%] left-[0.36%] h-[98.26%] w-[98.3%]">
              <Image src="/figma/stock/inventory.png" alt="Inventory and pricing dashboard" fill sizes="(min-width:768px) 668px, 100vw" />
            </div>
          </ImageReveal>

          <Stagger className="grid w-full gap-6 sm:grid-cols-2 min-[1380px]:flex min-[1380px]:w-[288px] min-[1380px]:shrink-0 min-[1380px]:flex-col min-[1380px]:gap-[210px]" stagger={0.2}>
            <StaggerItem variants={itemFromRight}>
              <Feature icon="/figma/stock/tags.svg" iconSize={35} title="Consistent pricing" text="Same price everywhere, or set by marketplace when needed." />
            </StaggerItem>
            <StaggerItem variants={itemFromRight}>
              <Feature icon="/figma/stock/spreadsheet.svg" iconSize={39} title="ERP or simple file" text="Connect your ERP, or keep it simple with a file upload." />
            </StaggerItem>
          </Stagger>
        </div>

        {/* Figma keeps this line transparent (2199:422) — kept for screen readers only. */}
        <p className="sr-only">Fewer out-of-stock cancellations. Hours saved every week.</p>
      </ScalePanel>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 03 — Detailed analytics & reports                                   */
/* ------------------------------------------------------------------ */

const ANALYTICS_FEATURES = [
  { icon: "/figma/analytics/chart-line.svg", size: 35, title: "Order and AOV trends", text: "Daily, weekly and monthly, plus busiest hours.", pos: "min-[1380px]:left-[72.7%] min-[1380px]:top-[156px]" },
  { icon: "/figma/analytics/trophy.svg", size: 32, title: "Product performance", text: "Top sellers, slow movers, category and brand results.", pos: "min-[1380px]:left-[56.9%] min-[1380px]:top-[253px]" },
  { icon: "/figma/analytics/package-x.svg", size: 38, title: "Cancellations & out-of-stock", text: "See what's being cancelled and what's going out of stock.", pos: "min-[1380px]:left-[72.6%] min-[1380px]:top-[353px]" },
  { icon: "/figma/analytics/spreadsheet.svg", size: 39, title: "Ready-to-share reports", text: "Export to Excel for your team or accountant.", pos: "min-[1380px]:left-[57.35%] min-[1380px]:top-[474px]", pale: true },
];

export function Analytics() {
  return (
    <section id="analytics" className="scroll-mt-28 px-4 pt-24 lg:pt-[95px]">
      <Header
        tag="03 / DETAILED ANALYTICS & REPORTS"
        title="See what’s really selling - across every platform."
        text="Qorloop turns your marketplace orders into clear dashboards and reports. Compare platforms, spot your best and worst sellers, and catch problems early — all without building spreadsheets."
        titleMax={721}
        textMax={510}
        gapText={30}
        textClass="!text-black"
      />

      <ScalePanel className="relative mx-auto mt-[42px] max-w-[1341px] overflow-hidden rounded-[14px] bg-teal min-[1380px]:h-[619px]">
        <ImageReveal className="relative m-3 aspect-[695/592] min-[1380px]:absolute min-[1380px]:top-[2.13%] min-[1380px]:left-[1.3%] min-[1380px]:m-0 min-[1380px]:h-[95.66%] min-[1380px]:w-[51.86%] min-[1380px]:aspect-auto">
          <Image src="/figma/analytics/sales.png" alt="Sales performance dashboard" fill sizes="(min-width:1280px) 700px, 100vw" className="rounded-[10px]" />
        </ImageReveal>

        <Stagger className="grid gap-6 p-6 sm:grid-cols-2 min-[1380px]:absolute min-[1380px]:inset-0 min-[1380px]:block min-[1380px]:p-0" stagger={0.12}>
          <StaggerItem variants={itemFromRight} className="min-[1380px]:absolute min-[1380px]:top-[58px] min-[1380px]:left-[56.67%]">
            <div className="group flex items-center gap-4 text-white">
              <Image src="/figma/analytics/channels-tile.svg" alt="" width={78} height={70} className="shrink-0 transition-transform duration-500 group-hover:scale-105 group-hover:-rotate-3" />
              <div className="flex max-w-[213px] flex-col gap-[5px]">
                <p className="text-lg leading-[23.5px] font-semibold whitespace-nowrap">All channels, one view</p>
                <p className="text-xs text-white/90">Total sales with a breakdown by each marketplace.</p>
              </div>
            </div>
          </StaggerItem>
          {ANALYTICS_FEATURES.map((f) => (
            <StaggerItem key={f.title} variants={itemFromRight} className={cx("min-[1380px]:absolute", f.pos)}>
              <Feature icon={f.icon} iconSize={f.size} title={f.title} text={f.text} pale={f.pale} textWidth={250} />
            </StaggerItem>
          ))}
        </Stagger>
      </ScalePanel>

      <Reveal className="mt-8" y={12}>
        <CheckLine>Decision based on data, not guesswork.</CheckLine>
      </Reveal>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Connected operations (ERP)                                          */
/* ------------------------------------------------------------------ */

const glassCard =
  "relative overflow-hidden rounded-[12px] border-[3px] border-white [background-image:linear-gradient(188deg,#004145_32.557%,#ffffff_248.34%)]";

function FlowArrows() {
  return (
    <span aria-hidden className="block size-[38px] shrink-0 rotate-90 sm:rotate-0">
      <span className="animate-nudge block">
        <Image src="/figma/erp/arrows.svg" alt="" width={38} height={38} />
      </span>
    </span>
  );
}

const ERP_NODES = [
  { icon: "/figma/erp/database.svg", size: 37, title: "Your ERP", sub: "Stock . Prices . Costs" },
  { icon: "/figma/erp/workflow.svg", size: 38, title: "Qorloop", sub: "One connected portal" },
  { icon: "/figma/erp/store.svg", size: 41, title: "Marketplaces", sub: "Orders . Sales" },
];

const ERP_FEATURES = [
  { icon: "/figma/erp/database.svg", size: 37, title: "ERP as your single source of truth", text: "Stock and prices come straight from your ERP and push to all marketplaces." },
  { icon: "/figma/erp/refresh.svg", size: 40, title: "Daily automatic sync", text: "Inventory and pricing stay up to date without re-typing." },
  { icon: "/figma/erp/store.svg", size: 41, title: "In-store + online in one view", text: "Combine in-store sales with marketplace sales in analytics." },
  { icon: "/figma/erp/coins.svg", size: 43, title: "Cost prices included", text: "ERP cost data enables accurate product-level reporting." },
  { icon: "/figma/erp/spreadsheet.svg", size: 39, title: "No ERP? No problem", text: "Upload an Excel file or use an automatic file drop (SFTP)." },
];

export function Erp() {
  return (
    <section id="erp" className="scroll-mt-28 px-0 pt-24 sm:px-2 lg:pt-[97px]">
      <ScalePanel className="relative mx-auto max-w-[1447px] overflow-hidden rounded-[20px] bg-teal px-4 pt-[71px] pb-16">
        <GlowOrbs />
        <Header
          tone="light"
          tag="CONNECTED OPERATIONS"
          title="Your ERP and your marketplaces, finally talking to each other."
          text="Qorloop connects directly to your ERP. Stock, prices and cost prices flow from your ERP to every marketplace automatically, and marketplace sales flow back for complete reporting."
          titleMax={776}
          textMax={600}
          gapTag={47}
          gapText={46}
        />

        <Stagger className="mx-auto mt-16 flex flex-col items-center justify-center gap-[33px] sm:flex-row lg:mt-[85px]" stagger={0.18}>
          {ERP_NODES.map((n, i) => (
            <div key={n.title} className="contents">
              <StaggerItem variants={itemScale}>
                <div
                  onMouseMove={trackSpotlight}
                  className={cx(glassCard, "group flex size-[220px] flex-col items-center justify-center gap-10 transition-transform duration-500 hover:-translate-y-1.5 lg:size-[243px]")}
                >
                  {/* data "passes through" each node in turn: ERP → Qorloop → Marketplaces */}
                  <span
                    aria-hidden
                    className="animate-node-glow pointer-events-none absolute inset-0 rounded-[9px] opacity-0 shadow-[inset_0_0_0_2px_rgba(109,249,186,0.9),inset_0_0_42px_rgba(109,249,186,0.35)]"
                    style={{ animationDelay: `${i * 0.6}s` }}
                  />
                  <Spotlight color="rgba(109,249,186,0.2)" size={260} />
                  <IconTile src={n.icon} size={n.size} className="relative" />
                  <div className="relative flex flex-col items-center gap-3 text-center text-white">
                    <p className="font-heading text-[23px] font-extrabold">{n.title}</p>
                    <p className="font-heading text-base font-medium whitespace-nowrap">{n.sub}</p>
                  </div>
                </div>
              </StaggerItem>
              {i < ERP_NODES.length - 1 && (
                <StaggerItem>
                  <FlowArrows />
                </StaggerItem>
              )}
            </div>
          ))}
        </Stagger>

        <Reveal className="mt-[52px]" y={10}>
          <p className="text-center text-xs font-medium text-white">
            Automatic daily sync · No double entry · No manual copying between systems
          </p>
        </Reveal>

        <Stagger className="mx-auto mt-[50px] grid max-w-[1082px] gap-x-[141px] gap-y-[52px] md:grid-cols-2 md:pl-[13px]" stagger={0.1}>
          {ERP_FEATURES.map((f) => (
            <StaggerItem key={f.title}>
              <Feature icon={f.icon} iconSize={f.size} title={f.title} text={f.text} textWidth={440} />
            </StaggerItem>
          ))}
        </Stagger>

        <Reveal className="mt-16 lg:mt-[70px]" y={10}>
          <p className="text-center text-sm font-semibold text-white">
            One connected system from your stockroom to every customer&apos;s screen.
          </p>
        </Reveal>
      </ScalePanel>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Steps — Simple from day one                                         */
/* ------------------------------------------------------------------ */

function StepNumber({ n }: { n: number }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, n, { duration: 0.9, ease: EASE, onUpdate: (x) => setV(Math.round(x)) });
    return () => c.stop();
  }, [inView, n]);
  return (
    <p ref={ref} className="font-heading text-[92px] leading-[80px] font-extrabold tracking-[0.8px] text-teal tabular-nums">
      {String(v).padStart(2, "0")}
    </p>
  );
}

function InfoCard({ top, title, text, gap = 8 }: { top: React.ReactNode; title: string; text: string; gap?: number }) {
  return (
    <div
      onMouseMove={trackSpotlight}
      className="group relative flex h-[284px] w-full flex-col justify-center overflow-hidden rounded-[20px] border border-teal bg-white px-3 transition-[transform,box-shadow] duration-500 ease-out-expo hover:-translate-y-2 hover:shadow-[0_24px_50px_-20px_rgba(0,65,69,0.45)]"
    >
      {/* mint glow that follows the cursor */}
      <Spotlight color="rgba(109,249,186,0.32)" />
      <div className="relative mx-auto flex w-full max-w-[388px] flex-col gap-[70px]">
        {top}
        <div className="flex flex-col" style={{ gap }}>
          <p className="font-heading text-[26px] leading-[33px] font-extrabold text-teal">{title}</p>
          <p className="max-w-[365px] text-base text-black">{text}</p>
        </div>
      </div>
    </div>
  );
}

const STEPS = [
  { title: "Connect", text: "Link your marketplace accounts and your ERP, if you have one." },
  { title: "Manage", text: "Receive live orders and update stock and prices from one portal." },
  { title: "Grow", text: "Use analytics and reports to sell more and waste less." },
];

export function Steps() {
  return (
    <section id="how" className="scroll-mt-28 px-4 pt-24 lg:pt-[91px]">
      <Header
        tag="SIMPLE FROM DAY ONE"
        title="Three steps to a more connected store."
        text="Get your marketplaces and your existing systems working together through one straightforward workflow."
        titleMax={766}
        textMax={500}
        gapText={23}
      />
      <Stagger className="mx-auto mt-16 grid max-w-[1340px] gap-6 md:grid-cols-3 lg:mt-[93px] lg:gap-[52px]" stagger={0.15}>
        {STEPS.map((s, i) => (
          <StaggerItem key={s.title}>
            <InfoCard top={<StepNumber n={i + 1} />} title={s.title} text={s.text} />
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
  { icon: "/figma/eco/cart.svg", size: 39, title: "Delivery Marketplace" },
  { icon: "/figma/eco/database.svg", size: 37, title: "Your ERP" },
  { icon: "/figma/eco/spreadsheet.svg", size: 39, title: "Excel upload" },
  { icon: "/figma/eco/cloud-upload.svg", size: 32, title: "Automatic file drop" },
];

export function Ecosystem() {
  return (
    <section className="px-0 pt-24 sm:px-2 lg:pt-[117px]">
      <ScalePanel className="relative mx-auto max-w-[1447px] overflow-hidden rounded-[20px] bg-teal px-4 pt-[71px] pb-16 lg:pb-[70px]">
        <GlowOrbs />
        <Header
          tone="light"
          tag="ONE CONNECTED ECOSYSTEM"
          title="Work with the tools you already use."
          text="Connect delivery marketplaces, your ERP or a simple spreadsheet — all through Qorloop."
          titleMax={666}
          textMax={406}
          gapTag={17}
          gapText={8}
        />
        <Stagger className="mx-auto mt-14 grid max-w-[1224px] grid-cols-1 justify-items-center gap-8 sm:grid-cols-2 lg:mt-[60px] lg:grid-cols-4 lg:gap-[84px]" stagger={0.12}>
          {ECO.map((c, i) => (
            <StaggerItem key={c.title} variants={itemScale}>
              <div
                onMouseMove={trackSpotlight}
                style={{ ["--float" as string]: "-6px", ["--float-dur" as string]: "4s", ["--float-delay" as string]: `${i * -0.9}s` }}
                className={cx(glassCard, "animate-float group flex h-[216px] w-[243px] flex-col items-center justify-center gap-10 transition-shadow duration-500 hover:shadow-[0_0_40px_-6px_rgba(109,249,186,0.6)]")}
              >
                <Spotlight color="rgba(109,249,186,0.2)" size={260} />
                <IconTile src={c.icon} size={c.size} className="relative" />
                <p className="relative font-heading text-xl font-extrabold whitespace-nowrap text-white">{c.title}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal className="mt-14 lg:mt-[62px]" y={10}>
          <p className="text-center text-sm font-medium text-white">More platforms coming soon.</p>
        </Reveal>
      </ScalePanel>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Who it's for                                                        */
/* ------------------------------------------------------------------ */

const WHO = [
  { icon: "/figma/who/restaurant.svg", size: 39, title: "Restaurants", text: "Handle every delivery order from one live queue, even at peak hours." },
  { icon: "/figma/who/grocery.svg", size: 39, title: "Grocery stores", text: "Keep thousands of items' stock and prices accurate on every marketplace, every day." },
  { icon: "/figma/who/store.svg", size: 44, title: "Retail stores", text: "Sync your ERP with your marketplaces and see online and in-store sales together." },
];

export function WhoItsFor() {
  return (
    <section id="who" className="scroll-mt-28 px-4 pt-24 lg:pt-[110px]">
      <Header
        tag="MADE FOR YOUR DAY-TO-DAY"
        title="Built for the way your business works."
        text="Whether you're managing a busy kitchen or thousands of products, keep every marketplace in sync."
        titleMax={766}
        textMax={500}
        gapText={23}
      />
      <Stagger className="mx-auto mt-14 grid max-w-[1340px] gap-6 md:grid-cols-3 lg:mt-[71px] lg:gap-[52px]" stagger={0.15}>
        {WHO.map((w) => (
          <StaggerItem key={w.title}>
            <InfoCard top={<IconTile src={w.icon} size={w.size} />} title={w.title} text={w.text} gap={12} />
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
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const bgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.15, 1.05, 1.15]);

  return (
    <section id="demo" className="scroll-mt-28 px-0 pt-24 sm:px-2 lg:pt-[154px]">
      <ScalePanel className="mx-auto max-w-[1445px]" from={0.92}>
        <div ref={ref} className="relative flex min-h-[582px] items-center justify-center overflow-hidden rounded-[20px] bg-teal px-4 py-20">
          <motion.div aria-hidden style={{ y: bgY, scale: bgScale }} className="absolute inset-0">
            <Image src="/figma/cta/bg.png" alt="" fill sizes="1445px" className="object-cover" />
          </motion.div>
          <Stagger className="relative flex max-w-[778px] flex-col items-center text-center" stagger={0.12}>
            <StaggerItem>
              <SectionTag tone="light">YOUR NEXT SHIFT STARTS HERE</SectionTag>
            </StaggerItem>
            <StaggerItem className="mt-[33px]" variants={passThrough}>
              <SectionHeading tone="light" className="mx-auto max-w-[681px]">
                <SplitWords text="Run every marketplace from one screen." />
              </SectionHeading>
            </StaggerItem>
            <StaggerItem className="mt-[23px]">
              <p className="max-w-[609px] font-jakarta text-[17px] leading-[28.5px] text-white sm:text-[19px]">
                See how Qorloop can bring your orders, stock, prices and reports together in one connected portal.
              </p>
            </StaggerItem>
            <StaggerItem className="mt-[47px] flex flex-wrap items-center justify-center gap-3">
              <Magnetic>
                <PrimaryButton className="!text-black" />
              </Magnetic>
              <Magnetic>
                <a
                  href="https://wa.me/"
                  className="inline-flex h-12 w-[206px] items-center justify-center rounded-[10px] border border-teal bg-white font-jakarta text-sm font-bold text-teal transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-10px_rgba(255,255,255,0.6)]"
                >
                  Contact us on Whatsapp
                </a>
              </Magnetic>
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

const FOOTER = [
  { title: "Product", links: ["Dashboard and reports", "Catalogue", "Marketplace Price"] },
  { title: "Roadmap", links: ["Phase 1: Sync & Fix", "Phase 2: Connect", "Phases 3 and 4"] },
  { title: "Company", links: ["About", "Contact", "Book a demo"] },
  { title: "Legal", links: ["Privacy", "Terms", "Security"] },
];

export function Footer() {
  return (
    <footer className="px-4 pt-20 lg:pt-[99px]">
      <Reveal className="mx-auto flex max-w-[1340px] flex-col gap-12 min-[1380px]:flex-row min-[1380px]:items-center min-[1380px]:justify-between">
        <div className="flex w-[269px] flex-col gap-4">
          <div className="flex h-[73px] w-[204px] items-center rounded-[10px] bg-teal p-2">
            <div className="relative h-[51px] w-[181px] overflow-hidden">
              <Image src="/figma/footer/logo.png" alt="Qorloop" width={720} height={228} className="absolute top-[-3.92%] left-0 h-[107.84%] w-full max-w-none" />
            </div>
          </div>
          <p className="font-jakarta text-sm leading-[21px] font-medium text-[#232323]">One truth for every price and every shelf.</p>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:flex sm:items-stretch sm:gap-0">
          {FOOTER.map((col, i) => (
            <Fragment key={col.title}>
              <span
                aria-hidden
                className={cx(
                  "hidden w-px self-stretch bg-divider sm:block",
                  i === 0 ? "sm:mr-6 min-[1380px]:mr-[88px]" : "sm:mx-6 min-[1380px]:mx-[77px]",
                )}
              />
              <div className="sm:py-[9px]">
                <p className="font-jakarta text-xl leading-[21px] font-extrabold text-forest">{col.title}</p>
                <ul className="mt-[25px] flex flex-col gap-[21px]">
                  {col.links.map((l) => (
                    <li key={l}>
                      <a href="#" className="font-jakarta text-base leading-[21px] whitespace-nowrap text-black transition-colors hover:text-forest">
                        {l}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </Fragment>
          ))}
        </div>
      </Reveal>

      <div className="mx-auto mt-16 flex h-[60px] max-w-[1336px] items-center justify-center border-t border-rule lg:mt-[69px]">
        <p className="font-jakarta text-[13px] leading-[19.5px] text-black">© 2026 Qorloop. All rights reserved.</p>
      </div>
    </footer>
  );
}
