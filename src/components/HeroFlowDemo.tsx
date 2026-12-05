"use client";

import Image from "next/image";
import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type AnimationPlaybackControls,
  type MotionValue,
} from "motion/react";
import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { EASE } from "./motion";

/*
 * PREVIEW — "Flow" hero demo (alternative to HeroDemo.tsx, shown on /preview only).
 *
 * The difference from HeroDemo: the stage (channels → hub → outputs) stays on screen for all
 * four chapters. Each chapter only adds a story on top of it:
 *  1. Every channel, connected   channels light up one by one, lines draw, data starts flowing
 *  2. One order, start to finish an order chip travels channel → hub → each output; a stepper follows it
 *  3. Menus and stock in sync    a sold-out toggle pushes back out to every channel, one tick at a time
 *  4. Every number, one view     the Analytics card opens into a live panel
 * Output cards carry counters that keep ticking across chapters, so the dashboard feels live.
 *
 * Same player rules as HeroDemo: everything is timed off one clock (the progress bar), so Pause
 * freezes the story; CSS/WAAPI animations are paused via getAnimations().
 */

const W = 1054;
const H = 715;
const SCENE_H = 657; // browser bar + canvas, without the player controls
const COMPACT_BELOW = 0.62; // scale under which the controls move out of the scaled window (phones)
const SCENE_MS = 8000;

const TABS = [
  "Every channel, connected",
  "One order, start to finish",
  "Menus and stock in sync",
  "Every number, one view",
];

const POP = [0.34, 1.56, 0.64, 1] as const;
const tx = (x: number, y = 0, s = 1) => `translate(${x}px, ${y}px) scale(${s})`;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/* ------------------------------------------------------------------ */
/* Clocks                                                               */
/* ------------------------------------------------------------------ */

/** Progress of the current chapter, 0 → 1. */
const Clock = createContext<MotionValue<number> | null>(null);
/** Chapter index + progress (0 → 4). Drives the always-ticking counters. */
const Timeline = createContext<MotionValue<number> | null>(null);

function useClock() {
  const c = useContext(Clock);
  if (!c) throw new Error("Must render inside <HeroFlowDemo>");
  return c;
}

function useTimeline() {
  const t = useContext(Timeline);
  if (!t) throw new Error("Must render inside <HeroFlowDemo>");
  return t;
}

/** Count-up tied to the chapter clock (pauses with it). Never counts backwards. */
function useCountUp(target: number, format: (v: number) => string, duration = 1.6, delay = 0) {
  const clock = useClock();
  const max = useRef(0);
  return useTransform(clock, (p) => {
    const t = clamp01(((p * SCENE_MS) / 1000 - delay) / duration);
    max.current = Math.max(max.current, 1 - Math.pow(1 - t, 3));
    return format(target * max.current);
  });
}

/* ------------------------------------------------------------------ */
/* Geometry (canvas is 1030×591)                                        */
/* ------------------------------------------------------------------ */

const DY = 24; // nudges the whole stage down so it sits centred in the canvas
const HUB = { x: 465, y: 231.5 + DY, w: 105, h: 100 };
const HUB_C = { x: 517.5, y: 281.5 + DY };
const LEFT_X = 31;
const LEFT_W = 200;
const LEFT_EDGE = LEFT_X + LEFT_W;
const LEFT_Y = [201.5, 281.5, 361.5].map((y) => y + DY);
const RIGHT_X = 743;
const RIGHT_W = 256;
const RIGHT_H = 60;
const RIGHT_Y = [167.5, 243.5, 319.5, 395.5].map((y) => y + DY);
const LABEL_Y = 106 + DY;
const CARD_Y = 382 + DY; // order / menu card under the hub
const TOAST_Y = 470 + DY;

const leftPath = (cy: number) => `M${LEFT_EDGE} ${cy} C 350 ${cy}, 350 ${HUB_C.y}, ${HUB.x} ${HUB_C.y}`;
const leftPathRev = (cy: number) => `M${HUB.x} ${HUB_C.y} C 350 ${HUB_C.y}, 350 ${cy}, ${LEFT_EDGE} ${cy}`;
const rightPath = (cy: number) => `M${HUB.x + HUB.w} ${HUB_C.y} C 660 ${HUB_C.y}, 655 ${cy}, ${RIGHT_X} ${cy}`;

/* ------------------------------------------------------------------ */
/* Story timings (ms into the chapter)                                  */
/* ------------------------------------------------------------------ */

const CONNECT_AT = [400, 1200, 2000];
const OUTPUTS_AT = 2800;

const ORDER_LEGS = [
  { d: leftPath(LEFT_Y[0]), from: 600, to: 1700 },
  { d: rightPath(RIGHT_Y[0]), from: 2000, to: 2900 },
  { d: rightPath(RIGHT_Y[1]), from: 3300, to: 4200 },
  { d: rightPath(RIGHT_Y[2]), from: 4600, to: 5500 },
  { d: rightPath(RIGHT_Y[3]), from: 5900, to: 6800 },
];
const ORDER_ARRIVE = ORDER_LEGS.slice(1).map((l) => l.to);
const ORDER_DONE = 7000;

const MENU_TOGGLE = 1300;
const SYNC_START = 1800;
const SYNC_AT = [2300, 3000, 3700];

/* ------------------------------------------------------------------ */
/* Data                                                                 */
/* ------------------------------------------------------------------ */

type Channel = { name: string; logo?: string; tag?: string; icon?: string };

const CHANNELS: Channel[] = [
  { name: "Talabat", logo: "/figma/hero/talabat.svg" },
  { name: "Snoonu", logo: "/figma/hero/snoonu.svg", tag: "Snoonu" },
  { name: "Rafeeq", logo: "/figma/hero/rafeeq.svg", tag: "Rafeeq" },
];

const N = CHANNELS.length;

const OUTPUTS = [
  { title: "Orders", sub: "One live queue", icon: "/figma/hero/cart.svg", full: true },
  { title: "Checkout", sub: "Posted to your ERP", icon: "/figma/hero/checkout.svg" },
  { title: "Live inventory", sub: "Stock synced everywhere", icon: "/figma/hero/stack.svg" },
  { title: "Analytics", sub: "Every channel, one view", icon: "/figma/hero/signal.svg" },
];

type Tone = "green" | "amber" | "grey";
const TONE: Record<Tone, string> = {
  green: "bg-[#e3f5e6] text-[#1d7a37]",
  amber: "bg-[#fbe6bd] text-[#8a5a00]",
  grey: "bg-[#eceeef] text-[#4b5563]",
};

const ORDER_BADGES: { label: string; tone: Tone }[] = [
  { label: "Accepted · #1048", tone: "green" },
  { label: "Posted · INV-2291", tone: "green" },
  { label: "Stock −3 · synced", tone: "green" },
  { label: "+QAR 86 today", tone: "green" },
];

const STEPS = ["Received", "Accepted", "In ERP", "Stock", "Done"];

/* ------------------------------------------------------------------ */
/* Small pieces                                                         */
/* ------------------------------------------------------------------ */

function ChannelLogo({ i, size = 28 }: { i: number; size?: number }) {
  const c = CHANNELS[i];
  if (c.logo) {
    return (
      <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
        <Image src={c.logo} alt="" width={size} height={size} className="absolute inset-0 size-full" />
        {c.tag && <span className="relative text-[5px] leading-none font-bold text-white">{c.tag}</span>}
      </span>
    );
  }
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-md bg-[#e8f5ee]"
      style={{ width: size, height: size }}
    >
      {/* icon as a mask, so white- or green-stroked SVGs both render in the brand colour */}
      <span
        className="bg-forest"
        style={{
          width: size * 0.62,
          height: size * 0.62,
          mask: `url(${c.icon}) center / contain no-repeat`,
          WebkitMask: `url(${c.icon}) center / contain no-repeat`,
        }}
      />
    </span>
  );
}

function ColumnLabel({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <p className="absolute font-heading text-[12px] font-extrabold tracking-[0.6px] text-[#4f4f4f]" style={style}>
      {children}
    </p>
  );
}

function Badge({ label, tone }: { label: string; tone: Tone }) {
  return (
    <motion.span
      key={label}
      initial={{ opacity: 0, transform: tx(0, 5, 0.9) }}
      animate={{ opacity: 1, transform: tx(0) }}
      transition={{ duration: 0.3, ease: EASE }}
      className={`inline-block truncate rounded-full px-2 py-[2px] text-[10px] font-semibold ${TONE[tone]}`}
    >
      {label}
    </motion.span>
  );
}

/** A connector: faint base line + a stroke that draws itself (CSS transition, so it pauses). */
function Line({ d, drawn, delay = 0 }: { d: string; drawn: boolean; delay?: number }) {
  return (
    <svg className="pointer-events-none absolute inset-0 overflow-visible" width={1030} height={591} aria-hidden>
      <path d={d} stroke="#23cb89" strokeOpacity={0.16} strokeWidth={2} fill="none" />
      <path
        d={d}
        pathLength={1}
        stroke="#23cb89"
        strokeWidth={2}
        fill="none"
        strokeDasharray="1 1"
        style={{
          strokeDashoffset: drawn ? 0 : 1,
          transition: `stroke-dashoffset 0.7s ease-in-out ${drawn ? delay : 0}s`,
        }}
      />
    </svg>
  );
}

/** Ambient data packets on a path. Negative delays start them mid-flight, so nothing piles up at the start. */
function Packets({ d, seed }: { d: string; seed: number }) {
  return (
    <>
      {[0, 1].map((k) => (
        <span
          key={k}
          className="packet h-[3px] w-[16px] rounded-2xl bg-forest shadow-[0_0_6px_0_#0b6b45]"
          style={
            {
              offsetPath: `path("${d}")`,
              "--dur": "2.2s",
              "--delay": `${-(k * 1.1 + seed * 0.37)}s`,
            } as CSSProperties
          }
        />
      ))}
    </>
  );
}

function Hub() {
  return (
    <motion.div
      className="absolute flex items-center justify-center rounded-[12px] border-4 border-forest bg-gradient-to-b from-white to-[#ceffec] drop-shadow-[0_0_5px_rgba(11,107,69,0.87)]"
      style={{ left: HUB.x, top: HUB.y, width: HUB.w, height: HUB.h }}
      initial={{ transform: "scale(0.6)", opacity: 0 }}
      animate={{ transform: "scale(1)", opacity: 1 }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <span data-always className="animate-ring absolute inset-[-4px] rounded-[12px] border-4 border-forest" />
      <Image src="/figma/hero/q-tile.png" alt="Qorloop" width={52} height={51} />
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/* Stage — stays mounted for every chapter                              */
/* ------------------------------------------------------------------ */

function Stage({ active, ms }: { active: number; ms: number }) {
  const timeline = useTimeline();
  const orders = useTransform(timeline, (g) => (1271 + Math.floor(g * 3.4)).toLocaleString("en-US"));
  const posted = useTransform(timeline, (g) => String(312 + Math.floor(g * 3.4)));
  const sales = useTransform(timeline, (g) => `QAR ${(48120 + Math.round(g * 118)).toLocaleString("en-US")}`);

  const ch0 = active === 0;
  const connected = ch0 ? CONNECT_AT.filter((t) => ms >= t).length : CHANNELS.length;
  const outputsLive = !ch0 || ms >= OUTPUTS_AT;
  const synced = active === 2 ? SYNC_AT.filter((t) => ms >= t).length : 0;
  const syncing = active === 2 && ms >= SYNC_START && synced < CHANNELS.length;
  const arrived = active === 1 ? ORDER_ARRIVE.filter((t) => ms >= t).length : 0;

  const hiChannel = ch0
    ? connected > 0 && ms < CONNECT_AT[connected - 1] + 700
      ? connected - 1
      : -1
    : active === 1 && ms >= 300 && ms < 1800
      ? 0
      : -1;
  const hiOutput =
    active === 1 && arrived > 0 && ms < ORDER_ARRIVE[arrived - 1] + 1100 ? arrived - 1 : syncing ? 2 : -1;

  const syncDone = SYNC_AT[SYNC_AT.length - 1] + 900;
  const leftFwd = (i: number) =>
    ch0 ? connected > i && ms >= CONNECT_AT[i] + 700 : active === 3 || (active === 2 && (ms < SYNC_START || ms >= syncDone));
  const leftRev = (i: number) => active === 2 && ms >= SYNC_START && synced <= i;
  const rightFlow = ch0 ? ms >= OUTPUTS_AT + 700 : active !== 1;

  const caption = ch0
    ? `${connected} of ${CHANNELS.length} channels connected`
    : active === 1 && ms >= ORDER_LEGS[0].to && ms < ORDER_DONE
      ? "Routing order #1048"
      : syncing
        ? `Syncing menu · ${synced} of ${CHANNELS.length}`
        : active === 2 && synced === CHANNELS.length
          ? "Menu in sync everywhere"
          : `${CHANNELS.length} channels connected`;

  const badge = (j: number): { label: string; tone: Tone } | null => {
    if (active === 1 && arrived > j) return ORDER_BADGES[j];
    if (active === 2 && j === 2 && ms >= SYNC_START)
      return synced === CHANNELS.length
        ? { label: `Salad sold out · ${N}/${N}`, tone: "amber" }
        : { label: `Syncing ${synced}/${N}…`, tone: "grey" };
    return null;
  };

  const metric = [orders, posted, "142", sales] as const;
  const metricLabel = ["today", "in ERP", "SKUs", "today"];

  return (
    <>
      <ColumnLabel style={{ left: LEFT_X, top: LABEL_Y }}>SALES CHANNELS</ColumnLabel>
      <ColumnLabel style={{ left: RIGHT_X, top: LABEL_Y }}>YOUR OPERATION</ColumnLabel>

      {/* lines + packets under the cards */}
      {LEFT_Y.map((cy, i) => (
        <Line key={`l${i}`} d={leftPath(cy)} drawn={connected > i} />
      ))}
      {RIGHT_Y.map((cy, j) => (
        <Line key={`r${j}`} d={rightPath(cy)} drawn={outputsLive} delay={j * 0.12} />
      ))}
      {LEFT_Y.map((cy, i) =>
        leftRev(i) ? (
          <Packets key={`pr${i}`} d={leftPathRev(cy)} seed={i} />
        ) : leftFwd(i) ? (
          <Packets key={`pf${i}`} d={leftPath(cy)} seed={i} />
        ) : null,
      )}
      {rightFlow && RIGHT_Y.map((cy, j) => <Packets key={`po${j}`} d={rightPath(cy)} seed={j + 2} />)}

      {/* channels */}
      {LEFT_Y.map((cy, i) => {
        const on = connected > i;
        const isSynced = active === 2 && synced > i;
        const isSyncing = syncing && synced === i;
        return (
          <motion.div
            key={i}
            className="absolute"
            style={{ left: LEFT_X, top: cy - 22 }}
            initial={{ opacity: 0, transform: tx(-30) }}
            animate={{ opacity: 1, transform: tx(0) }}
            transition={{ duration: 0.6, ease: EASE, delay: i * 0.08 }}
          >
            <div
              className={`flex h-[44px] items-center justify-between rounded-lg border bg-white px-[10px] transition-[border-color,box-shadow,opacity,filter] duration-500 ${
                on ? "opacity-100" : "opacity-50 grayscale"
              } ${
                hiChannel === i || isSyncing
                  ? "border-forest shadow-[0_0_0_4px_rgba(35,203,137,0.22)]"
                  : "border-[#d2d2d2]"
              }`}
              style={{ width: LEFT_W }}
            >
              <div className="flex items-center gap-[8px]">
                <ChannelLogo i={i} size={26} />
                <p className="text-[13px] font-semibold text-black">{CHANNELS[i].name}</p>
              </div>
              {isSynced ? (
                <motion.span
                  initial={{ transform: "scale(0)" }}
                  animate={{ transform: "scale(1)" }}
                  transition={{ duration: 0.45, ease: POP }}
                  className="flex"
                >
                  <Image src="/figma/check-circle.svg" alt="Synced" width={16} height={16} />
                </motion.span>
              ) : isSyncing ? (
                <span className="size-3.5 animate-spin rounded-full border-2 border-forest border-t-transparent" />
              ) : (
                <span className="relative flex size-[7px]">
                  {on && <span className="absolute inset-0 animate-ping rounded-full bg-live/60" />}
                  <span
                    className={`relative size-[7px] rounded-full transition-colors duration-500 ${on ? "bg-live" : "bg-[#cfcfcf]"}`}
                  />
                </span>
              )}
            </div>
          </motion.div>
        );
      })}

      <Hub />
      <p
        className="absolute w-[220px] -translate-x-1/2 text-center text-xs font-medium text-black"
        style={{ left: HUB_C.x, top: HUB.y + HUB.h + 16 }}
      >
        <motion.span
          key={caption}
          initial={{ opacity: 0, transform: tx(0, 6) }}
          animate={{ opacity: 1, transform: tx(0) }}
          transition={{ duration: 0.3 }}
          className="inline-block"
        >
          {caption}
        </motion.span>
      </p>

      {/* outputs */}
      {RIGHT_Y.map((cy, j) => {
        const o = OUTPUTS[j];
        const b = badge(j);
        return (
          <motion.div
            key={j}
            className="absolute"
            style={{ left: RIGHT_X, top: cy - RIGHT_H / 2 }}
            initial={{ opacity: 0, transform: tx(30) }}
            animate={{ opacity: 1, transform: tx(0) }}
            transition={{ duration: 0.6, ease: EASE, delay: 0.2 + j * 0.08 }}
          >
            <div
              className={`flex items-center gap-[11px] rounded-lg border bg-white px-2 transition-[border-color,box-shadow,opacity] duration-500 ${
                hiOutput === j
                  ? "border-forest shadow-[0_0_0_4px_rgba(35,203,137,0.22),0_12px_28px_-12px_rgba(11,107,69,0.45)]"
                  : "border-[#d2d2d2]"
              } ${outputsLive ? "opacity-100" : "opacity-60"}`}
              style={{ width: RIGHT_W, height: RIGHT_H }}
            >
              {o.full ? (
                <Image src={o.icon} alt="" width={38} height={38} />
              ) : (
                <span className="flex size-[38px] shrink-0 items-center justify-center rounded-[5px] bg-forest">
                  <Image src={o.icon} alt="" width={17} height={17} />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <p className="text-[13px] font-semibold text-black">{o.title}</p>
                  <motion.p className="text-[13px] font-bold text-black tabular-nums">{metric[j]}</motion.p>
                </div>
                <div className="mt-[3px] flex items-center justify-between gap-2">
                  <div className="min-w-0 truncate">
                    {b ? <Badge label={b.label} tone={b.tone} /> : <p className="truncate text-[11px] text-[#6e6e6e]">{o.sub}</p>}
                  </div>
                  <p className="shrink-0 text-[10px] text-[#8a8a8a]">{metricLabel[j]}</p>
                </div>
              </div>
            </div>
          </motion.div>
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Chapter overlays (mounted per chapter, fade in/out over the stage)   */
/* ------------------------------------------------------------------ */

function Toast({ icon, title, sub }: { icon: ReactNode; title: string; sub: string }) {
  return (
    <motion.div
      className="absolute flex items-center gap-2.5 rounded-xl border border-[#d9e7df] bg-white px-2.5 py-2 shadow-[0_16px_36px_-16px_rgba(0,48,48,0.45)]"
      style={{ left: RIGHT_X, top: TOAST_Y, width: RIGHT_W }}
      initial={{ opacity: 0, transform: tx(0, 14, 0.96) }}
      animate={{ opacity: 1, transform: tx(0) }}
      exit={{ opacity: 0, transform: tx(0, -8, 0.98) }}
      transition={{ duration: 0.4, ease: EASE }}
    >
      {icon}
      <div className="min-w-0">
        <p className="truncate text-[12px] font-semibold text-black">{title}</p>
        <p className="truncate text-[10.5px] text-[#6e6e6e]">{sub}</p>
      </div>
    </motion.div>
  );
}

/** The order chip, riding one leg of the route. Position comes from the clock, so it pauses with it. */
function Token({ d, from, to }: { d: string; from: number; to: number }) {
  const clock = useClock();
  const dist = useTransform(clock, (p) => `${easeInOut(clamp01((p * SCENE_MS - from) / (to - from))) * 100}%`);
  const opacity = useTransform(clock, (p) => {
    const ms = p * SCENE_MS;
    if (ms < from - 150 || ms > to + 400) return 0;
    if (ms < from) return (ms - from + 150) / 150;
    if (ms > to + 250) return 1 - (ms - to - 250) / 150;
    return 1;
  });
  return (
    <motion.div
      className="absolute top-0 left-0 z-10 flex items-center gap-1.5 rounded-full border-2 border-forest bg-white py-[3px] pr-2.5 pl-[3px] shadow-[0_6px_16px_-6px_rgba(11,107,69,0.6)]"
      style={{ offsetPath: `path("${d}")`, offsetRotate: "0deg", offsetDistance: dist, opacity }}
    >
      <ChannelLogo i={0} size={18} />
      <span className="text-[11px] font-bold text-black">#1048</span>
    </motion.div>
  );
}

function OrderOverlay({ ms }: { ms: number }) {
  const arrived = ORDER_ARRIVE.filter((t) => ms >= t).length;
  const status = ms >= ORDER_LEGS[0].to ? arrived : -1;

  return (
    <>
      {ORDER_LEGS.map((l, i) => (
        <Token key={i} {...l} />
      ))}

      {/* hub flash when the order lands */}
      {ms >= ORDER_LEGS[0].to && ms < ORDER_LEGS[0].to + 900 && (
        <motion.span
          className="absolute rounded-[14px] border-4 border-[#23cb89]"
          style={{ left: HUB.x - 4, top: HUB.y - 4, width: HUB.w + 8, height: HUB.h + 8 }}
          initial={{ opacity: 0.8, transform: "scale(1)" }}
          animate={{ opacity: 0, transform: "scale(1.35)" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      )}

      {status >= 0 && (
        <motion.div
          className="absolute rounded-xl border border-[#d2d2d2] bg-white px-3.5 py-3 shadow-[0_20px_44px_-20px_rgba(0,65,69,0.4)]"
          style={{ left: HUB_C.x - 150, top: CARD_Y, width: 300 }}
          initial={{ opacity: 0, transform: tx(0, 18, 0.95) }}
          animate={{ opacity: 1, transform: tx(0) }}
          transition={{ duration: 0.5, ease: POP }}
        >
          <div className="flex items-center justify-between">
            <p className="flex items-center gap-2 text-[13px] font-bold text-black">
              <ChannelLogo i={0} size={20} /> Order #1048
            </p>
            <Badge label={STEPS[status]} tone={status === STEPS.length - 1 ? "green" : status === 0 ? "grey" : "amber"} />
          </div>
          <p className="mt-1.5 text-[11px] text-[#6e6e6e]">Chicken wrap ×2, Orange juice, Hummus</p>
          <div className="mt-1 flex justify-between text-[11px]">
            <span className="text-[#6e6e6e]">3 items · Talabat</span>
            <span className="font-bold text-black">QAR 86.00</span>
          </div>
          <div className="mt-3 flex items-center">
            {STEPS.map((s, i) => (
              <div key={s} className="flex flex-1 items-center last:flex-none">
                <span
                  className={`size-[9px] rounded-full border-2 transition-colors duration-300 ${
                    status >= i ? "border-forest bg-forest" : "border-[#cfcfcf] bg-white"
                  }`}
                />
                {i < STEPS.length - 1 && (
                  <span className="mx-1 h-[2px] flex-1 overflow-hidden rounded bg-[#e5e5e5]">
                    <span
                      className="block h-full origin-left bg-forest transition-transform duration-[600ms] ease-out-expo"
                      style={{ transform: `scaleX(${status > i ? 1 : 0})` }}
                    />
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="mt-1 flex justify-between text-[9px] text-[#6e6e6e]">
            {STEPS.map((s, i) => (
              <span key={s} className={status >= i ? "font-semibold text-black" : ""}>
                {s}
              </span>
            ))}
          </div>
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        {ms >= 300 && ms < ORDER_DONE && (
          <Toast
            key="new"
            icon={<ChannelLogo i={0} size={28} />}
            title="New order #1048 · Talabat"
            sub="3 items · QAR 86 · just now"
          />
        )}
        {ms >= ORDER_DONE && (
          <Toast
            key="done"
            icon={<Image src="/figma/check-circle.svg" alt="" width={28} height={28} />}
            title="Order #1048 completed"
            sub="Accepted and posted automatically"
          />
        )}
      </AnimatePresence>
    </>
  );
}

function MenuOverlay({ ms }: { ms: number }) {
  const soldOut = ms >= MENU_TOGGLE;
  const synced = SYNC_AT.filter((t) => ms >= t).length;
  const done = synced === CHANNELS.length;

  return (
    <>
      {ms >= 1400 && (
        <motion.div
          className="absolute flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-[#f1d9a6] bg-white py-1 pr-2.5 pl-1.5 shadow-[0_8px_20px_-10px_rgba(0,0,0,0.3)]"
          style={{ left: HUB_C.x, top: HUB.y - 38 }}
          initial={{ opacity: 0, transform: tx(0, 10, 0.9) }}
          animate={{ opacity: 1, transform: tx(0) }}
          transition={{ duration: 0.45, ease: POP }}
        >
          <span className="text-[13px]">🥗</span>
          <span className="text-[11px] font-semibold text-black">Garden salad</span>
          <span className={`rounded-full px-1.5 py-px text-[9px] font-semibold ${TONE.amber}`}>Sold out</span>
        </motion.div>
      )}

      {ms >= 300 && (
        <motion.div
          className="absolute rounded-xl border border-[#d2d2d2] bg-white px-3.5 py-3 shadow-[0_20px_44px_-20px_rgba(0,65,69,0.4)]"
          style={{ left: HUB_C.x - 150, top: CARD_Y, width: 300 }}
          initial={{ opacity: 0, transform: tx(0, 18, 0.95) }}
          animate={{ opacity: 1, transform: tx(0) }}
          transition={{ duration: 0.5, ease: POP }}
        >
          <div className="flex items-center justify-between">
            <p className="font-heading text-[13px] font-extrabold text-black">Menu</p>
            <p className="text-[10px] text-[#6e6e6e]">Applies to all channels</p>
          </div>
          <div
            className={`mt-2 flex items-center gap-2.5 rounded-lg border px-2.5 py-2 transition-colors duration-500 ${
              soldOut ? "border-[#f1d9a6] bg-[#fffaf0]" : "border-[#eee] bg-white"
            }`}
          >
            <span className="flex size-8 items-center justify-center rounded-md bg-[#e8f5ee] text-base">🥗</span>
            <div className="flex-1">
              <p className="text-[12px] font-semibold text-black">Garden salad</p>
              <p className="text-[10px] text-[#6e6e6e]">QAR 22 · SKU FD-312</p>
            </div>
            <span className={`text-[10px] font-semibold ${soldOut ? "text-[#8a5a00]" : "text-[#1d7a37]"}`}>
              {soldOut ? "Sold out" : "Available"}
            </span>
            {/* toggle */}
            <span
              className={`relative h-[18px] w-[32px] rounded-full transition-colors duration-300 ${soldOut ? "bg-[#d6d6d6]" : "bg-forest"}`}
            >
              <span
                className="absolute top-[2px] left-[2px] size-[14px] rounded-full bg-white shadow transition-transform duration-300 ease-out-expo"
                style={{ transform: `translateX(${soldOut ? 0 : 14}px)` }}
              />
            </span>
          </div>
          <div className="mt-2.5 flex justify-between text-[10px]">
            <span className="text-[#6e6e6e]">
              {ms < SYNC_START ? `Live on ${N} channels` : done ? `Updated on ${N} channels` : `Updating channels · ${synced} of ${N}`}
            </span>
            {done && <span className="font-semibold text-[#1d7a37]">✓ Done</span>}
          </div>
          <div className="mt-1.5 h-[4px] overflow-hidden rounded-full bg-[#eef2f1]">
            <span
              className="block h-full origin-left rounded-full bg-forest transition-transform duration-500 ease-out-expo"
              style={{ transform: `scaleX(${synced / CHANNELS.length})` }}
            />
          </div>
        </motion.div>
      )}

      <AnimatePresence>
        {ms >= SYNC_AT[SYNC_AT.length - 1] + 400 && (
          <Toast
            key="synced"
            icon={<Image src="/figma/check-circle.svg" alt="" width={28} height={28} />}
            title={`Updated on ${N} channels`}
            sub="Garden salad sold out everywhere"
          />
        )}
      </AnimatePresence>
    </>
  );
}

/* --- Analytics panel ------------------------------------------------ */

const TODAY = [4, 7, 12, 26, 38, 30, 18, 14, 16, 24, 36, 44, 38, 24, 12];
const LAST_WEEK = [3, 6, 10, 21, 31, 27, 17, 13, 14, 21, 30, 36, 31, 21, 11];
const CHART = { w: 352, h: 110, max: 48 };

function smoothPath(vals: number[]) {
  const pts = vals.map((v, i) => [(i * CHART.w) / (vals.length - 1), CHART.h - (v / CHART.max) * CHART.h]);
  const f = (n: number) => n.toFixed(1);
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${f(c1[0])} ${f(c1[1])}, ${f(c2[0])} ${f(c2[1])}, ${f(p2[0])} ${f(p2[1])}`;
  }
  return d;
}
const TODAY_D = smoothPath(TODAY);
const LAST_D = smoothPath(LAST_WEEK);

const SPLIT = [
  { i: 0, pct: 45, c: "#0b6b45" },
  { i: 1, pct: 33, c: "#23cb89" },
  { i: 2, pct: 22, c: "#6df9ba" },
];

const PANEL = { x: 600, y: 22, w: 400, h: 548 };
// The Analytics card's rectangle, in panel coordinates: the panel opens out of it.
const FROM = {
  top: RIGHT_Y[3] - RIGHT_H / 2 - PANEL.y,
  left: RIGHT_X - PANEL.x,
  right: PANEL.x + PANEL.w - (RIGHT_X + RIGHT_W),
  bottom: PANEL.y + PANEL.h - (RIGHT_Y[3] + RIGHT_H / 2),
};

function AnalyticsOverlay({ ms }: { ms: number }) {
  const sales = useCountUp(48620, (v) => Math.round(v).toLocaleString("en-US"), 1.6, 0.5);
  const orders = useCountUp(1284, (v) => Math.round(v).toLocaleString("en-US"), 1.6, 0.6);
  const aov = useCountUp(37.9, (v) => v.toFixed(1), 1.6, 0.7);
  const drawn = ms >= 1000;

  return (
    <motion.div
      className="absolute overflow-hidden border border-[#d2d2d2] bg-white shadow-[0_30px_60px_-28px_rgba(0,48,48,0.5)]"
      style={{ left: PANEL.x, top: PANEL.y, width: PANEL.w, height: PANEL.h, borderRadius: 14 }}
      initial={{ clipPath: `inset(${FROM.top}px ${FROM.right}px ${FROM.bottom}px ${FROM.left}px round 8px)` }}
      animate={{ clipPath: "inset(0px 0px 0px 0px round 14px)" }}
      transition={{ duration: 0.75, ease: EASE, delay: 0.15 }}
    >
      <motion.div
        className="flex h-full flex-col px-5 py-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4, delay: 0.55 }}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="flex size-9 items-center justify-center rounded-md bg-forest">
              <Image src="/figma/hero/signal.svg" alt="" width={17} height={17} />
            </span>
            <div>
              <p className="text-[13px] font-bold text-black">Analytics</p>
              <p className="text-[10.5px] text-[#6e6e6e]">Today · all channels</p>
            </div>
          </div>
          <span className="flex items-center gap-1.5 rounded-full bg-[#e3f5e6] px-2 py-0.5 text-[10px] font-semibold text-[#1d7a37]">
            <span className="relative flex size-[6px]">
              <span className="absolute inset-0 animate-ping rounded-full bg-live/70" />
              <span className="relative size-[6px] rounded-full bg-live" />
            </span>
            Live
          </span>
        </div>

        <p className="mt-4 text-[11px] text-[#6e6e6e]">Sales today</p>
        <p className="font-heading text-[34px] leading-tight font-extrabold text-black tabular-nums">
          <span className="mr-1 text-[15px] font-bold text-[#4f4f4f]">QAR</span>
          <motion.span>{sales}</motion.span>
        </p>
        <p className="text-[11px] font-semibold text-[#1d7a37]">▲ 9.2% vs last week</p>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <div className="rounded-lg bg-[#f4f8f6] px-3 py-2">
            <p className="text-[10px] text-[#6e6e6e]">Orders</p>
            <motion.p className="text-[17px] font-extrabold text-black tabular-nums">{orders}</motion.p>
          </div>
          <div className="rounded-lg bg-[#f4f8f6] px-3 py-2">
            <p className="text-[10px] text-[#6e6e6e]">Avg. order value</p>
            <p className="text-[17px] font-extrabold text-black tabular-nums">
              <span className="text-[11px] font-bold text-[#4f4f4f]">QAR </span>
              <motion.span>{aov}</motion.span>
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between">
          <p className="text-[11px] font-semibold text-black">Sales by hour</p>
          <p className="flex items-center gap-3 text-[10px] text-[#6e6e6e]">
            <span className="flex items-center gap-1">
              <span className="h-[2px] w-3 rounded bg-forest" /> Today
            </span>
            <span className="flex items-center gap-1">
              <span className="h-0 w-3 border-t border-dashed border-[#9ca3af]" /> Last week
            </span>
          </p>
        </div>
        <svg className="mt-2 overflow-visible" width={CHART.w} height={CHART.h} aria-hidden>
          <defs>
            <linearGradient id="flow-area" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#23cb89" stopOpacity={0.28} />
              <stop offset="100%" stopColor="#23cb89" stopOpacity={0} />
            </linearGradient>
          </defs>
          <path
            d={LAST_D}
            stroke="#9ca3af"
            strokeWidth={1.4}
            strokeDasharray="3 3"
            fill="none"
            style={{ opacity: drawn ? 1 : 0, transition: "opacity 0.6s ease 0.2s" }}
          />
          <path
            d={`${TODAY_D} L${CHART.w} ${CHART.h} L0 ${CHART.h} Z`}
            fill="url(#flow-area)"
            style={{ opacity: drawn ? 1 : 0, transition: "opacity 0.8s ease 0.9s" }}
          />
          <path
            d={TODAY_D}
            pathLength={1}
            stroke="#0b6b45"
            strokeWidth={2.2}
            fill="none"
            strokeDasharray="1 1"
            style={{ strokeDashoffset: drawn ? 0 : 1, transition: "stroke-dashoffset 1.4s cubic-bezier(0.22,1,0.36,1)" }}
          />
        </svg>
        <div className="mt-1 flex justify-between text-[9.5px] text-[#9a9a9a]">
          {["8am", "11am", "2pm", "5pm", "8pm", "10pm"].map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>

        <p className="mt-4 text-[11px] font-semibold text-black">Sales by channel</p>
        <div className="mt-2 flex h-[8px] gap-[2px] overflow-hidden rounded-full">
          {SPLIT.map((s, k) => (
            <motion.span
              key={s.i}
              className="h-full origin-left"
              style={{ width: `${s.pct}%`, backgroundColor: s.c }}
              initial={{ transform: "scaleX(0)" }}
              animate={{ transform: "scaleX(1)" }}
              transition={{ duration: 0.6, ease: EASE, delay: 1.3 + k * 0.12 }}
            />
          ))}
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-x-3 gap-y-1.5">
          {SPLIT.map((s) => (
            <span key={s.i} className="flex items-center gap-1.5 text-[10px] text-[#4f4f4f]">
              <span className="size-2 rounded-full" style={{ backgroundColor: s.c }} />
              <span className="truncate">{CHANNELS[s.i].name}</span>
              <span className="font-semibold text-black">{s.pct}%</span>
            </span>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}

const OVERLAYS: (((p: { ms: number }) => ReactNode) | null)[] = [null, OrderOverlay, MenuOverlay, AnalyticsOverlay];

/* ------------------------------------------------------------------ */
/* Player shell                                                         */
/* ------------------------------------------------------------------ */

/** Chapter time in ms as React state (20 Hz), reset to 0 for each new run of a chapter. */
function useChapterMs(progress: MotionValue<number>, runId: number) {
  const runRef = useRef(runId);
  runRef.current = runId;
  const [state, setState] = useState({ run: runId, ms: 0 });
  useMotionValueEvent(progress, "change", (p) => {
    const ms = Math.floor((p * SCENE_MS) / 50) * 50;
    const run = runRef.current;
    setState((s) => (s.run === run && s.ms === ms ? s : { run, ms }));
  });
  return state.run === runId ? state.ms : 0;
}

export function HeroFlowDemo({ onPausedChange }: { onPausedChange?: (paused: boolean) => void } = {}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const inView = useInView(wrapRef, { amount: 0.35 });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [runId, setRunId] = useState(0);
  const [started, setStarted] = useState(false);

  const progress = useMotionValue(0);
  const barX = useTransform(progress, (p) => `${(p - 1) * 100}%`);
  const activeRef = useRef(0);
  activeRef.current = active;
  const timeline = useTransform(() => activeRef.current + progress.get());
  const anim = useRef<AnimationPlaybackControls | null>(null);
  const ms = useChapterMs(progress, runId);

  useEffect(() => {
    if (inView) setStarted(true);
  }, [inView]);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1, e.contentRect.width / W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const playing = inView && !paused && !reduce;

  useLayoutEffect(() => {
    progress.set(reduce ? 1 : 0);
  }, [runId, reduce, progress]);

  useEffect(() => {
    if (!playing) return;
    const remaining = Math.max(0, 1 - progress.get());
    anim.current = animate(progress, 1, {
      duration: (remaining * SCENE_MS) / 1000,
      ease: "linear",
      onComplete: () => {
        setActive((a) => (a + 1) % TABS.length);
        setRunId((r) => r + 1);
      },
    });
    return () => anim.current?.stop();
  }, [playing, runId, progress]);

  useEffect(() => {
    const el = wrapRef.current?.closest("#hero-demo") ?? canvasRef.current;
    if (!el) return;
    const all = el
      .getAnimations({ subtree: true })
      .filter((a) => !((a.effect as KeyframeEffect | null)?.target as Element | null)?.closest("[data-always]"));
    if (paused) all.forEach((a) => a.playState === "running" && a.pause());
    else all.forEach((a) => a.playState === "paused" && a.play());
    el.toggleAttribute("data-paused", paused);
    onPausedChange?.(paused);
  }, [paused, onPausedChange]);

  const go = (i: number) => {
    anim.current?.stop();
    setPaused(false);
    setActive(i);
    setRunId((r) => r + 1);
  };

  const Overlay = OVERLAYS[active];
  const compact = scale < COMPACT_BELOW;

  const pauseIcon =
    paused || reduce ? (
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
        <path d="M3 1.5v11l9-5.5z" fill="#0B6B45" />
      </svg>
    ) : (
      <svg width="11" height="13" viewBox="0 0 10.34 12.92" aria-hidden>
        <path d="M0 0h3.875v12.917H0zM6.458 0h3.875v12.917H6.458z" fill="#0B6B45" />
      </svg>
    );

  const bar = (i: number) => (
    <span className="relative block h-[5px] w-full overflow-hidden rounded-[64px] bg-[#cfcfcf]">
      <motion.span
        className={`absolute inset-0 rounded-[64px] bg-forest ${i < active ? "transition-transform duration-500 ease-out" : ""}`}
        style={{ x: i === active ? barX : i < active ? "0%" : "-100%", opacity: i > active ? 0 : 1 }}
      />
    </span>
  );

  // browser bar + canvas, laid out at full size (1054px) and scaled as one piece
  const scene = (
    <>
      <div className="absolute top-4 left-[16.69px] flex items-center gap-[26px]">
        <Image src="/figma/hero/traffic-lights.svg" alt="" width={59} height={12} className="h-[11.75px] w-[59.24px]" />
        <div className="flex h-[29px] w-[263px] items-center justify-center rounded-lg border-[0.5px] border-[#c2c2c2] bg-white text-sm font-medium text-[#525252]">
          yourstore.qorloop.com / dashboard
        </div>
      </div>

      <div
        ref={canvasRef}
        className="absolute top-[60px] left-1/2 h-[591px] w-[1030px] -translate-x-1/2 overflow-hidden rounded-lg border border-[#ccc]"
      >
        <Image src="/figma/hero/dash-bg.png" alt="" fill sizes="1030px" className="object-cover" />
        <div className="absolute inset-0 bg-[rgba(226,255,241,0.78)]" />
        <div className="dot-grid absolute inset-0 opacity-70" />
        <Clock.Provider value={progress}>
          <Timeline.Provider value={timeline}>
            {started && <Stage active={active} ms={ms} />}
            <AnimatePresence>
              {started && Overlay && (
                <motion.div
                  key={`${active}-${runId}`}
                  className="pointer-events-none absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: EASE }}
                >
                  <Overlay ms={ms} />
                </motion.div>
              )}
            </AnimatePresence>
          </Timeline.Provider>
        </Clock.Provider>
      </div>
    </>
  );

  // Phones: only the scene shrinks. The window frame and the player controls stay full size, and the
  // current chapter's name is shown under its bar so it can be read.
  if (compact) {
    return (
      <div ref={wrapRef} className="relative w-full">
        <div className="overflow-hidden rounded-2xl border border-[#cacaca] bg-white shadow-[0_40px_80px_-30px_rgba(0,48,48,0.45)]">
        <div className="relative w-full" style={{ height: SCENE_H * scale }}>
          <div className="absolute top-0 left-0 origin-top-left" style={{ width: W, height: SCENE_H, transform: `scale(${scale})` }}>
            {scene}
          </div>
        </div>
        <div className="flex items-start gap-3 px-3 pt-2 pb-3.5">
          <button
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play demo" : "Pause demo"}
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-[#d9d9d9] shadow-[0_0_4px_rgba(0,0,0,0.25)] transition-transform active:scale-95"
          >
            {pauseIcon}
          </button>
          <div className="min-w-0 flex-1 pt-[13px]">
            <div className="flex gap-2">
              {TABS.map((t, i) => (
                <button
                  key={t}
                  onClick={() => go(i)}
                  aria-label={t}
                  aria-current={i === active ? "step" : undefined}
                  className={`-my-3 basis-0 py-3 transition-[flex-grow] duration-500 ease-out ${i === active ? "grow-[3]" : "grow"}`}
                >
                  {bar(i)}
                </button>
              ))}
            </div>
            {/* the current chapter, readable: the whole row is its width */}
            <motion.p
              key={active}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="mt-2 text-[14px] leading-[18px] font-semibold text-black"
            >
              {TABS[active]}
            </motion.p>
          </div>
        </div>
        </div>
      </div>
    );
  }

  return (
    <div ref={wrapRef} className="relative w-full" style={{ height: H * scale }}>
      <div
        className="absolute top-0 left-0 origin-top-left overflow-hidden rounded-2xl border border-[#cacaca] bg-white shadow-[0_40px_80px_-30px_rgba(0,48,48,0.45)]"
        style={{ width: W, height: H, transform: `scale(${scale})` }}
      >
        {scene}

        <div className="absolute top-[666px] left-1/2 flex -translate-x-1/2 items-center gap-5">
          <button
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play demo" : "Pause demo"}
            className="flex h-[37px] w-9 items-center justify-center rounded-full border border-[#d9d9d9] shadow-[0_0_4px_rgba(0,0,0,0.33)] transition-transform hover:scale-105"
          >
            {pauseIcon}
          </button>
          <div className="flex items-center gap-9">
            {TABS.map((t, i) => (
              <button key={t} onClick={() => go(i)} className="flex w-[208.44px] flex-col gap-[7px] text-left">
                {bar(i)}
                <span className={`text-xs font-semibold transition-colors ${i <= active ? "text-black" : "text-[#767676]"}`}>
                  {t}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
