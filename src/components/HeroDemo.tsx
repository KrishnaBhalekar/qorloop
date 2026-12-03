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
 * Hero dashboard demo — Figma "Frame 14" (1054×715) with a 1030×591 canvas.
 * Rendered at its exact design size and scaled to fit the container, so every
 * pixel position from Figma holds at any viewport width.
 *
 * Four auto-playing scenes with progress tabs + pause (Grubtech-style hero):
 *  1. Every channel, connected   (exact Figma frame, animated)
 *  2. One order, start to finish
 *  3. Menus and stock in sync
 *  4. Every number, one view
 *
 * Pause freezes everything, like Grubtech's player:
 *  - Scene steps and count-ups are driven by the same clock as the progress bar
 *    (`progress`), so stopping the bar stops the story.
 *  - Every movement inside the demo runs as a browser animation (Motion's
 *    hardware-accelerated transform/opacity/filter, or CSS transitions and keyframes).
 *    Pause calls .pause() on all of them and Play resumes them from the same point.
 */

const W = 1054;
const H = 715;
const SCENE_MS = 7000;

const TABS = [
  "Every channel, connected",
  "One order, start to finish",
  "Menus and stock in sync",
  "Every number, one view",
];

/** Small overshoot for "pop" entrances, expressed as a cubic-bezier so it stays pausable. */
const POP = [0.34, 1.56, 0.64, 1] as const;

const tx = (x: number, y = 0, s = 1) => `translate(${x}px, ${y}px) scale(${s})`;

/* ------------------------------------------------------------------ */
/* Scene clock                                                          */
/* ------------------------------------------------------------------ */

const Clock = createContext<MotionValue<number> | null>(null);

function useClock() {
  const c = useContext(Clock);
  if (!c) throw new Error("Scene must render inside <HeroDemo>");
  return c;
}

/** Current step index: how many of `timesMs` the scene clock has passed. Never goes backwards. */
function useSteps(timesMs: number[]) {
  const clock = useClock();
  const [step, setStep] = useState(0);
  const sync = (p: number) => {
    const ms = p * SCENE_MS;
    const s = timesMs.filter((t) => ms >= t).length;
    // monotonic: the outgoing scene keeps its final state while it fades out
    setStep((prev) => (s > prev ? s : prev));
  };
  useMotionValueEvent(clock, "change", sync);
  useEffect(() => {
    sync(clock.get());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return step;
}

/** Count-up tied to the scene clock (pauses with it). Returns a MotionValue of formatted text. */
function useCountUp(target: number, format: (v: number) => string, duration = 1.6, delay = 0) {
  const clock = useClock();
  const max = useRef(0);
  return useTransform(clock, (p) => {
    const t = Math.min(1, Math.max(0, ((p * SCENE_MS) / 1000 - delay) / duration));
    const eased = 1 - Math.pow(1 - t, 3);
    max.current = Math.max(max.current, eased);
    return format(target * max.current);
  });
}

/* ------------------------------------------------------------------ */
/* Shared bits                                                         */
/* ------------------------------------------------------------------ */

const CHANNELS = [
  { name: "Talabat", logo: "/figma/hero/talabat.svg", tag: null },
  { name: "Snoonu", logo: "/figma/hero/snoonu.svg", tag: "Snoonu" },
  { name: "Rafeeq", logo: "/figma/hero/rafeeq.svg", tag: "Rafeeq" },
] as const;

function ChannelLogo({ i, size = 32 }: { i: number; size?: number }) {
  const c = CHANNELS[i];
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <Image src={c.logo} alt="" width={size} height={size} className="absolute inset-0 size-full" />
      {c.tag && <span className="relative text-[5px] leading-none font-bold text-white">{c.tag}</span>}
    </span>
  );
}

function ColumnLabel({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return (
    <p className="absolute font-heading text-[13px] font-extrabold tracking-[0.26px] text-[#4f4f4f]" style={style}>
      {children}
    </p>
  );
}

/** Animated connector: draws itself (CSS stroke transition), then streams glowing packets along the path. */
function Connector({ d, show, delay = 0, packets = true }: { d: string; show: boolean; delay?: number; packets?: boolean }) {
  return (
    <>
      <svg className="pointer-events-none absolute inset-0 overflow-visible" width={1030} height={591} aria-hidden>
        <path d={d} stroke="#23cb89" strokeOpacity={0.18} strokeWidth={2} fill="none" />
        <path
          d={d}
          pathLength={1}
          stroke="#23cb89"
          strokeWidth={2}
          fill="none"
          strokeDasharray="1 1"
          style={{
            strokeDashoffset: show ? 0 : 1,
            transition: `stroke-dashoffset 0.7s ease-in-out ${show ? delay : 0}s`,
          }}
        />
      </svg>
      {show && packets && (
        <>
          {[0, 1].map((k) => (
            <span
              key={k}
              className="packet h-[3.6px] w-[19px] rounded-2xl bg-forest shadow-[0_0_6px_0_#0b6b45]"
              style={
                {
                  offsetPath: `path("${d}")`,
                  "--dur": "2.4s",
                  "--delay": `${delay + 0.7 + k * 1.2}s`,
                  opacity: 1,
                } as CSSProperties
              }
            />
          ))}
        </>
      )}
    </>
  );
}

/** Central Qorloop hub tile (Figma 2199:731). Its pulse ring always runs, even while the demo is paused. */
function Hub({ x = 465, y = 231.5 }: { x?: number; y?: number }) {
  return (
    <motion.div
      className="absolute flex h-[100px] w-[105px] items-center justify-center rounded-[12px] border-4 border-forest bg-gradient-to-b from-white to-[#ceffec] drop-shadow-[0_0_5px_rgba(11,107,69,0.87)]"
      style={{ left: x, top: y }}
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
/* Scene 1 — Every channel, connected (Figma 2199:615)                 */
/* ------------------------------------------------------------------ */

const LEFT_Y = [192, 285, 378]; // channel card centre lines
const RIGHT_Y = [199.4, 278.4, 357.4, 436.4]; // output card centre lines
const HUB_C = { x: 517.5, y: 281.5 };

const OUTPUTS = [
  { title: "Orders", sub: "One live queue", icon: "/figma/hero/cart.svg", full: true },
  { title: "Checkout", sub: "Posted to your POS/ERP", icon: "/figma/hero/checkout.svg" },
  { title: "Live inventory", sub: "Stock synced everywhere", icon: "/figma/hero/stack.svg" },
  { title: "Analytics", sub: "Every channel, one view", icon: "/figma/hero/signal.svg" },
];

function OutputCard({ o }: { o: (typeof OUTPUTS)[number] }) {
  return (
    <div className="flex w-[253px] items-center gap-[13px] rounded-lg border border-[#d2d2d2] bg-white p-2">
      {o.full ? (
        <Image src={o.icon} alt="" width={42} height={42} />
      ) : (
        <span className="flex size-[42px] items-center justify-center rounded-[5px] bg-forest">
          <Image src={o.icon} alt="" width={18} height={18} className="size-[18.4px]" />
        </span>
      )}
      <div className="flex flex-col gap-[5px] whitespace-nowrap">
        <p className="text-[13px] font-semibold text-black">{o.title}</p>
        <p className="text-[11px] text-[#6e6e6e]">{o.sub}</p>
      </div>
    </div>
  );
}

function ChannelCard({ i, live }: { i: number; live: boolean }) {
  return (
    <div className="flex h-[46px] w-[220.43px] items-center justify-between rounded-lg border border-[#d2d2d2] bg-white px-[11px]">
      <div className="flex items-center gap-[7px]">
        <ChannelLogo i={i} size={i === 0 ? 32 : 28} />
        <p className="text-[13px] font-semibold text-black">{CHANNELS[i].name}</p>
      </div>
      <span className="relative flex size-[6.43px]">
        {live && <span className="absolute inset-0 animate-ping rounded-full bg-live/70" />}
        <span className={`relative size-[6.43px] rounded-full transition-colors duration-500 ${live ? "bg-live" : "bg-[#cfcfcf]"}`} />
      </span>
    </div>
  );
}

function ConnectScene() {
  // steps: 1..3 = channels connected, 4 = outputs live
  const step = useSteps([500, 1200, 1900, 2700]);
  const connected = Math.min(step, 3);

  return (
    <>
      <ColumnLabel style={{ left: 31, top: 116 }}>SALES CHANNELS</ColumnLabel>
      {LEFT_Y.map((cy, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: 31, top: cy - 23 }}
          initial={{ opacity: 0, transform: tx(-30) }}
          animate={{ opacity: 1, transform: tx(0) }}
          transition={{ duration: 0.6, ease: EASE, delay: i * 0.12 }}
        >
          <ChannelCard i={i} live={connected > i} />
        </motion.div>
      ))}

      {LEFT_Y.map((cy, i) => (
        <Connector key={`l${i}`} d={`M251.4 ${cy} C 360 ${cy}, 360 ${HUB_C.y}, 465 ${HUB_C.y}`} show={connected > i} />
      ))}
      {RIGHT_Y.map((cy, i) => (
        <Connector
          key={`r${i}`}
          d={`M570 ${HUB_C.y} C 660 ${HUB_C.y}, 655 ${cy}, 743.2 ${cy}`}
          show={step >= 4}
          delay={i * 0.12}
        />
      ))}

      <Hub />
      <p className="absolute w-[160px] -translate-x-1/2 text-center text-xs font-medium text-black" style={{ left: 517, top: 349 }}>
        <motion.span
          key={connected}
          initial={{ opacity: 0, transform: tx(0, 6) }}
          animate={{ opacity: 1, transform: tx(0) }}
          transition={{ duration: 0.3 }}
          className="inline-block"
        >
          {connected}
        </motion.span>{" "}
        {connected === 1 ? "channel" : "channels"} connected
      </p>

      <ColumnLabel style={{ left: 743.2, top: 119.37 }}>WHAT YOU GET</ColumnLabel>
      {RIGHT_Y.map((cy, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: 743.2, top: cy - 30 }}
          initial={{ opacity: 0, transform: tx(30) }}
          animate={step >= 4 ? { opacity: 1, transform: tx(0) } : { opacity: 0.35, transform: tx(0) }}
          transition={{ duration: 0.6, ease: EASE, delay: step >= 4 ? 0.5 + i * 0.12 : i * 0.08 }}
        >
          <OutputCard o={OUTPUTS[i]} />
        </motion.div>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 2 — One order, start to finish                                */
/* ------------------------------------------------------------------ */

const STATUSES = [
  { label: "New", cls: "bg-[#e3f5e6] text-[#1d7a37]" },
  { label: "Accepted", cls: "bg-[#fbe6bd] text-[#8a5a00]" },
  { label: "Preparing", cls: "bg-[#e6e8ea] text-[#374151]" },
  { label: "Completed", cls: "bg-[#e6e8ea] text-[#374151]" },
];

function OrderScene() {
  // 1 toast in, 2 card in, 3..5 status steps, 6 posted to ERP
  const step = useSteps([300, 1000, 2000, 3000, 4000, 4700]);
  const status = Math.max(0, Math.min(step - 2, 3));

  return (
    <>
      <ColumnLabel style={{ left: 31, top: 116 }}>NEW ORDER</ColumnLabel>
      {step >= 1 && (
        <motion.div
          className="absolute flex w-[230px] items-center gap-2.5 rounded-lg border border-[#d2d2d2] bg-white p-2.5 shadow-[0_12px_30px_-12px_rgba(11,107,69,0.35)]"
          style={{ left: 31, top: 255 }}
          initial={{ opacity: 0, transform: tx(0, -24, 0.9) }}
          animate={{ opacity: 1, transform: tx(0, 0, 1) }}
          transition={{ duration: 0.55, ease: POP }}
        >
          <motion.span
            className="flex size-9 items-center justify-center rounded-md bg-forest"
            animate={{ transform: ["rotate(0deg)", "rotate(-14deg)", "rotate(12deg)", "rotate(-8deg)", "rotate(6deg)", "rotate(0deg)"] }}
            transition={{ duration: 0.9, delay: 0.3 }}
          >
            <Image src="/figma/orders/bell.svg" alt="" width={22} height={22} className="brightness-0 invert" />
          </motion.span>
          <div className="flex flex-col gap-1">
            <p className="flex items-center gap-1.5 text-[13px] font-semibold text-black">
              <ChannelLogo i={0} size={16} /> Talabat · #1048
            </p>
            <p className="text-[11px] text-[#6e6e6e]">3 items · QAR 86 · just now</p>
          </div>
        </motion.div>
      )}

      <Connector d="M261 278 C 300 278, 300 278, 340 278" show={step >= 2} packets={false} />

      {step >= 2 && (
        <motion.div
          className="absolute w-[340px] rounded-xl border border-[#d2d2d2] bg-white p-4 shadow-[0_20px_50px_-20px_rgba(0,65,69,0.35)]"
          style={{ left: 345, top: 120 }}
          initial={{ opacity: 0, transform: tx(0, 30, 0.95) }}
          animate={{ opacity: 1, transform: tx(0, 0, 1) }}
          transition={{ duration: 0.6, ease: EASE }}
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="font-heading text-lg font-extrabold text-black">#1048</p>
              <p className="text-[11px] text-[#6e6e6e]">12:42 · ApplePay</p>
            </div>
            <AnimatePresence mode="wait">
              <motion.span
                key={status}
                initial={{ opacity: 0, transform: tx(0, 8, 0.9) }}
                animate={{ opacity: 1, transform: tx(0, 0, 1) }}
                exit={{ opacity: 0, transform: tx(0, -8, 0.9) }}
                transition={{ duration: 0.25 }}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUSES[status].cls}`}
              >
                {STATUSES[status].label}
              </motion.span>
            </AnimatePresence>
          </div>

          <ul className="mt-3 space-y-2 border-y border-[#eee] py-3 text-[13px] text-black">
            {[
              ["Classic chicken wrap", "×2", "56.00"],
              ["Fresh orange juice", "×1", "14.00"],
              ["Hummus", "×1", "16.00"],
            ].map(([n, q, p]) => (
              <li key={n} className="flex justify-between">
                <span>
                  {n} <span className="text-[#6e6e6e]">{q}</span>
                </span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <p className="mt-2 flex justify-between text-[13px] font-semibold text-black">
            <span>Total</span>
            <span>QAR 86.00</span>
          </p>

          {/* stepper */}
          <div className="mt-4 flex items-center">
            {STATUSES.map((s, i) => (
              <div key={s.label} className="flex flex-1 items-center last:flex-none">
                <span
                  className={`flex size-5 items-center justify-center rounded-full border-2 text-[10px] font-bold transition-colors duration-300 ${
                    status >= i ? "border-forest bg-forest text-white" : "border-[#cfcfcf] bg-white text-[#9ca3af]"
                  }`}
                >
                  {status > i ? "✓" : i + 1}
                </span>
                {i < STATUSES.length - 1 && (
                  <span className="mx-1 h-[3px] flex-1 overflow-hidden rounded bg-[#e5e5e5]">
                    <span
                      className="block h-full origin-left bg-forest transition-transform duration-[600ms] ease-out-expo"
                      style={{ transform: `scaleX(${status > i ? 1 : 0})` }}
                    />
                  </span>
                )}
              </div>
            ))}
          </div>
          <div className="mt-1.5 flex justify-between text-[10px] text-[#6e6e6e]">
            {STATUSES.map((s) => (
              <span key={s.label}>{s.label}</span>
            ))}
          </div>
        </motion.div>
      )}

      <Connector d="M685 278 C 715 278, 715 278, 743 278" show={step >= 6} />
      <ColumnLabel style={{ left: 743.2, top: 116 }}>POSTED AUTOMATICALLY</ColumnLabel>
      {[
        { o: OUTPUTS[1], at: 6, y: 248 },
        { o: { title: "Live inventory", sub: "Stock deducted on 3 channels", icon: "/figma/hero/stack.svg" }, at: 6, y: 326 },
      ].map(({ o, at, y }, i) => (
        <motion.div
          key={o.title}
          className="absolute"
          style={{ left: 743.2, top: y }}
          initial={{ opacity: 0.3, transform: tx(20) }}
          animate={step >= at ? { opacity: 1, transform: tx(0) } : { opacity: 0.3, transform: tx(20) }}
          transition={{ duration: 0.5, ease: EASE, delay: i * 0.2 }}
        >
          <OutputCard o={o as (typeof OUTPUTS)[number]} />
        </motion.div>
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 3 — Menus and stock in sync                                   */
/* ------------------------------------------------------------------ */

function StockScene() {
  // 1 highlight row, 2 price changes, 3 stock restocked, 4 push, 5..7 channels synced
  const step = useSteps([700, 1400, 2100, 2800, 3500, 4100, 4700]);
  const price = step >= 2 ? 24 : 22;

  const rows = [
    { name: "Classic chicken wrap", sku: "FD-204", price: 28, stock: "In stock" },
    { name: "Fresh orange juice", sku: "DR-118", price: 14, stock: "In stock" },
    { name: "Garden salad", sku: "FD-312", price, stock: step >= 3 ? "In stock" : "Low stock", hot: true },
  ];

  return (
    <>
      <motion.div
        className="absolute w-[380px] overflow-hidden rounded-xl border border-[#d2d2d2] bg-white"
        style={{ left: 31, top: 140 }}
        initial={{ opacity: 0, transform: tx(-30) }}
        animate={{ opacity: 1, transform: tx(0) }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <div className="flex items-center justify-between px-4 pt-3.5 pb-2.5">
          <p className="font-heading text-[15px] font-extrabold text-black">Inventory &amp; pricing</p>
          <p className="text-[10px] text-[#6e6e6e]">Last sync · 2 min ago</p>
        </div>
        <div className="flex justify-between bg-[#e8f5ee] px-4 py-2 text-[11px] font-semibold text-black">
          <span>Product availability</span>
          <span className="text-forest">Manage →</span>
        </div>
        {rows.map((r) => (
          <div
            key={r.name}
            className={`grid grid-cols-[1fr_70px_80px] items-center border-t border-[#eee] px-4 py-2.5 transition-colors duration-500 ${
              r.hot && step >= 1 && step < 4 ? "bg-[#f0fff8]" : "bg-white"
            }`}
          >
            <div>
              <p className="text-[12px] font-semibold text-black">{r.name}</p>
              <p className="text-[10px] text-[#6e6e6e]">SKU · {r.sku}</p>
            </div>
            <motion.p
              key={r.price}
              initial={r.hot ? { transform: "scale(1.3)" } : false}
              animate={{ transform: "scale(1)" }}
              transition={{ duration: 0.4, ease: EASE }}
              className={`origin-left text-[12px] transition-colors duration-700 ${r.hot && step === 2 ? "text-forest" : "text-black"}`}
            >
              QAR {r.price}
            </motion.p>
            <motion.span
              key={r.stock}
              initial={r.hot ? { opacity: 0, transform: tx(0, 6) } : false}
              animate={{ opacity: 1, transform: tx(0) }}
              transition={{ duration: 0.35 }}
              className={`justify-self-end rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                r.stock === "In stock" ? "bg-[#e3f5e6] text-[#1d7a37]" : "bg-[#fbe6bd] text-[#8a5a00]"
              }`}
            >
              {r.stock}
            </motion.span>
          </div>
        ))}
        <div className="flex items-center justify-between border-t border-[#eee] px-4 py-3">
          <span className="text-[11px] text-[#6e6e6e]">Marketplace availability</span>
          <motion.span
            key={step >= 4 && step < 7 ? "publishing" : "idle"}
            className={`rounded-md px-3 py-1.5 text-[11px] font-semibold transition-colors duration-300 ${
              step >= 7 ? "bg-[#e3f5e6] text-[#1d7a37]" : "bg-forest text-white"
            }`}
            animate={step >= 4 && step < 7 ? { transform: ["scale(1)", "scale(0.94)", "scale(1)"] } : { transform: "scale(1)" }}
            transition={{ duration: 0.4 }}
          >
            {step >= 7 ? "Updates complete ✓" : step >= 4 ? "Publishing…" : "Publish update"}
          </motion.span>
        </div>
      </motion.div>

      <Connector d={`M411 ${HUB_C.y} C 440 ${HUB_C.y}, 440 ${HUB_C.y}, 465 ${HUB_C.y}`} show={step >= 4} packets={false} />
      <Hub />
      <p className="absolute w-[180px] -translate-x-1/2 text-center text-xs font-medium text-black" style={{ left: 517, top: 349 }}>
        {step >= 7 ? "All channels in sync" : step >= 4 ? "Syncing…" : "Ready to publish"}
      </p>

      <ColumnLabel style={{ left: 743.2, top: 140 }}>YOUR MARKETPLACES</ColumnLabel>
      {LEFT_Y.map((cy, i) => {
        const done = step >= 5 + i;
        return (
          <div key={i}>
            <Connector d={`M570 ${HUB_C.y} C 660 ${HUB_C.y}, 655 ${cy + 8}, 743.2 ${cy + 8}`} show={step >= 4} delay={i * 0.1} />
            <motion.div
              className="absolute flex h-[52px] w-[253px] items-center justify-between rounded-lg border border-[#d2d2d2] bg-white px-3"
              style={{ left: 743.2, top: cy + 8 - 26 }}
              initial={{ opacity: 0, transform: tx(30) }}
              animate={{ opacity: 1, transform: tx(0) }}
              transition={{ duration: 0.5, ease: EASE, delay: 0.2 + i * 0.1 }}
            >
              <div className="flex items-center gap-2">
                <ChannelLogo i={i} size={28} />
                <div>
                  <p className="text-[13px] font-semibold text-black">{CHANNELS[i].name}</p>
                  <p className="text-[10px] text-[#6e6e6e]">Garden salad · QAR {price}</p>
                </div>
              </div>
              {done ? (
                <motion.span
                  initial={{ transform: "scale(0)" }}
                  animate={{ transform: "scale(1)" }}
                  transition={{ duration: 0.45, ease: POP }}
                >
                  <Image src="/figma/check-circle.svg" alt="Synced" width={20} height={20} />
                </motion.span>
              ) : step >= 4 ? (
                <span className="size-4 animate-spin rounded-full border-2 border-forest border-t-transparent" />
              ) : (
                <span className="size-2 rounded-full bg-[#cfcfcf]" />
              )}
            </motion.div>
          </div>
        );
      })}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Scene 4 — Every number, one view                                    */
/* ------------------------------------------------------------------ */

const BARS = [
  { d: "Mon", h: 0.38, c: "#c4dede" },
  { d: "Tue", h: 0.55, c: "#0d4f4f" },
  { d: "Wed", h: 0.46, c: "#5f9898" },
  { d: "Thu", h: 0.7, c: "#0d4f4f" },
  { d: "Fri", h: 0.57, c: "#c4dede" },
  { d: "Sat", h: 0.82, c: "#5f9898" },
  { d: "Sun", h: 0.97, c: "#0d4f4f" },
];

const SHARE = [
  { i: 1, amount: 18420, pct: 43 },
  { i: 0, amount: 14180, pct: 33 },
  { i: 2, amount: 10200, pct: 24 },
];

function Stat({ label, value, sub, delay }: { label: string; value: MotionValue<string>; sub: string; delay: number }) {
  return (
    <motion.div
      className="flex-1 rounded-xl border border-[#d2d2d2] bg-white px-4 py-3"
      initial={{ opacity: 0, transform: tx(0, 20) }}
      animate={{ opacity: 1, transform: tx(0) }}
      transition={{ duration: 0.5, ease: EASE, delay }}
    >
      <p className="text-[11px] text-[#4f4f4f]">{label}</p>
      <motion.p className="mt-1 font-heading text-[26px] leading-tight font-extrabold text-black tabular-nums">{value}</motion.p>
      <p className="mt-1 text-[11px] font-semibold text-[#1d7a37]">{sub}</p>
    </motion.div>
  );
}

function AnalyticsScene() {
  const sales = useCountUp(42.8, (v) => `QAR ${v.toFixed(1)}k`, 1.6, 0.2);
  const orders = useCountUp(1284, (v) => Math.round(v).toLocaleString("en-US"), 1.6, 0.3);
  const aov = useCountUp(33.3, (v) => `QAR ${v.toFixed(1)}`, 1.6, 0.4);

  return (
    <>
      <div className="absolute flex gap-3" style={{ left: 31, top: 40, width: 968 }}>
        <Stat label="Total sales" value={sales} sub="Across all channels" delay={0} />
        <Stat label="Total orders" value={orders} sub="All marketplaces" delay={0.1} />
        <Stat label="Average order value" value={aov} sub="+12.8% vs last week" delay={0.2} />
      </div>

      <motion.div
        className="absolute rounded-xl border border-[#d2d2d2] bg-white p-4"
        style={{ left: 31, top: 172, width: 560, height: 380 }}
        initial={{ opacity: 0, transform: tx(0, 20) }}
        animate={{ opacity: 1, transform: tx(0) }}
        transition={{ duration: 0.5, ease: EASE, delay: 0.3 }}
      >
        <div className="flex justify-between">
          <p className="font-heading text-[15px] font-extrabold text-black">Sales over time</p>
          <p className="text-[13px] font-semibold text-[#1d7a37]">+12.8%</p>
        </div>
        <div className="mt-4 flex h-[270px] items-end gap-3 border-b border-[#eee] px-1">
          {BARS.map((b, i) => (
            <div key={b.d} className="flex h-full flex-1 flex-col justify-end">
              <motion.div
                className="w-full origin-bottom rounded-t-md"
                style={{ backgroundColor: b.c, height: `${b.h * 100}%` }}
                initial={{ transform: "scaleY(0)" }}
                animate={{ transform: "scaleY(1)" }}
                transition={{ duration: 0.9, ease: EASE, delay: 0.5 + i * 0.08 }}
              />
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-3 px-1 text-center text-[11px] text-[#4f4f4f]">
          {BARS.map((b) => (
            <span key={b.d} className="flex-1">
              {b.d}
            </span>
          ))}
        </div>
      </motion.div>

      <motion.div
        className="absolute rounded-xl border border-[#d2d2d2] bg-white"
        style={{ left: 607, top: 172, width: 392, height: 380 }}
        initial={{ opacity: 0, transform: tx(0, 20) }}
        animate={{ opacity: 1, transform: tx(0) }}
        transition={{ duration: 0.5, ease: EASE, delay: 0.4 }}
      >
        <div className="flex justify-between rounded-t-xl bg-[#e8f5ee] px-4 py-3 text-[13px] font-semibold text-black">
          <span>Sales by channel</span>
          <span>Share</span>
        </div>
        <div className="space-y-5 px-4 pt-5">
          {SHARE.map((s, k) => (
            <div key={s.i}>
              <div className="flex items-center justify-between text-[13px]">
                <span className="flex items-center gap-2 font-bold text-black">
                  <ChannelLogo i={s.i} size={22} /> {CHANNELS[s.i].name}
                </span>
                <span className="text-[#4f4f4f]">QAR {s.amount.toLocaleString("en-US")}</span>
                <span className="font-bold text-[#1d7a37]">{s.pct}%</span>
              </div>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#eef2f1]">
                <motion.div
                  className="h-full origin-left rounded-full bg-forest"
                  style={{ width: `${s.pct * 2}%` }}
                  initial={{ transform: "scaleX(0)" }}
                  animate={{ transform: "scaleX(1)" }}
                  transition={{ duration: 1, ease: EASE, delay: 0.8 + k * 0.15 }}
                />
              </div>
            </div>
          ))}
          <p className="border-t border-[#eee] pt-4 text-[11px] text-[#6e6e6e]">
            Export to Excel for your team or accountant.
          </p>
        </div>
      </motion.div>
    </>
  );
}

const SCENES = [ConnectScene, OrderScene, StockScene, AnalyticsScene];

/* ------------------------------------------------------------------ */
/* Player shell                                                         */
/* ------------------------------------------------------------------ */

export function HeroDemo({ onPausedChange }: { onPausedChange?: (paused: boolean) => void } = {}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const inView = useInView(wrapRef, { amount: 0.35 });
  const reduce = useReducedMotion();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [runId, setRunId] = useState(0); // remounts the scene when replaying the same tab

  // Progress of the active tab (0 → 1). It is also the scene clock: steps and count-ups read it,
  // so pausing the bar pauses the story. React only re-renders when the tab changes.
  const progress = useMotionValue(0);
  const barX = useTransform(progress, (p) => `${(p - 1) * 100}%`);
  const anim = useRef<AnimationPlaybackControls | null>(null);

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(1, e.contentRect.width / W)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const playing = inView && !paused && !reduce;

  // New tab → restart its bar. A layout effect runs after the commit and before paint, so the
  // tab that just finished keeps its full bar rather than flashing empty and refilling.
  useLayoutEffect(() => {
    progress.set(reduce ? 1 : 0);
  }, [runId, reduce, progress]);

  // Fill the active bar over the remaining scene time; resumes where it left off after a pause.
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

  // Freeze / resume every running animation in the demo area: Motion's browser animations,
  // CSS transitions (connector lines, stepper) and CSS keyframes (packets, pings, spinners),
  // plus the floating notification chips around the window (they live in #hero-demo).
  useEffect(() => {
    const el = wrapRef.current?.closest("#hero-demo") ?? canvasRef.current;
    if (!el) return;
    // [data-always] elements (the hub's pulse ring) keep running while paused.
    const all = el
      .getAnimations({ subtree: true })
      .filter((a) => !((a.effect as KeyframeEffect | null)?.target as Element | null)?.closest("[data-always]"));
    if (paused) all.forEach((a) => a.playState === "running" && a.pause());
    else all.forEach((a) => a.playState === "paused" && a.play());
    el.toggleAttribute("data-paused", paused); // CSS safety net for animations that start while paused
    onPausedChange?.(paused); // lets the hero switch off its 3D tilt + spotlight too
  }, [paused, onPausedChange]);

  const go = (i: number) => {
    anim.current?.stop();
    setPaused(false); // picking a tab plays it
    setActive(i);
    setRunId((r) => r + 1);
  };

  const Scene = SCENES[active];

  return (
    <div ref={wrapRef} className="relative w-full" style={{ height: H * scale }}>
      <div
        className="absolute top-0 left-0 origin-top-left overflow-hidden rounded-2xl border border-[#cacaca] bg-white shadow-[0_40px_80px_-30px_rgba(0,48,48,0.45)]"
        style={{ width: W, height: H, transform: `scale(${scale})` }}
      >
        {/* window chrome */}
        <div className="absolute top-4 left-[16.69px] flex items-center gap-[26px]">
          <Image src="/figma/hero/traffic-lights.svg" alt="" width={59} height={12} className="h-[11.75px] w-[59.24px]" />
          <div className="flex h-[29px] w-[263px] items-center justify-center rounded-lg border-[0.5px] border-[#c2c2c2] bg-white text-sm font-medium text-[#525252]">
            yourstore.qorloop.com / dashboard
          </div>
        </div>

        {/* canvas 1030×591 */}
        <div
          ref={canvasRef}
          className="absolute top-[60px] left-1/2 h-[591px] w-[1030px] -translate-x-1/2 overflow-hidden rounded-lg border border-[#ccc]"
        >
          <Image src="/figma/hero/dash-bg.png" alt="" fill sizes="1030px" className="object-cover" />
          <div className="absolute inset-0 bg-[rgba(201,254,229,0.65)]" />
          <Clock.Provider value={progress}>
            <AnimatePresence mode="wait">
              <motion.div
                key={`${active}-${runId}`}
                className="absolute inset-0"
                initial={{ opacity: 0, filter: "blur(8px)" }}
                animate={{ opacity: 1, filter: "blur(0px)" }}
                exit={{ opacity: 0, filter: "blur(8px)" }}
                transition={{ duration: 0.45, ease: EASE }}
              >
                {inView || active !== 0 || runId > 0 ? <Scene /> : null}
              </motion.div>
            </AnimatePresence>
          </Clock.Provider>
        </div>

        {/* controls (Figma 2199:784) */}
        <div className="absolute top-[666px] left-1/2 flex -translate-x-1/2 items-center gap-5">
          <button
            onClick={() => setPaused((p) => !p)}
            aria-label={paused ? "Play demo" : "Pause demo"}
            className="flex h-[37px] w-9 items-center justify-center rounded-full border border-[#d9d9d9] shadow-[0_0_4px_rgba(0,0,0,0.33)] transition-transform hover:scale-105"
          >
            {paused || reduce ? (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                <path d="M3 1.5v11l9-5.5z" fill="#0B6B45" />
              </svg>
            ) : (
              <svg width="11" height="13" viewBox="0 0 10.34 12.92" aria-hidden>
                <path d="M0 0h3.875v12.917H0zM6.458 0h3.875v12.917H6.458z" fill="#0B6B45" />
              </svg>
            )}
          </button>
          <div className="flex items-center gap-9">
            {TABS.map((t, i) => (
              <button key={t} onClick={() => go(i)} className="flex w-[208.44px] flex-col gap-[7px] text-left">
                <span className="relative h-[5px] w-full overflow-hidden rounded-[64px] bg-[#cfcfcf]">
                  {/* finished tabs stay full; the active tab fills; upcoming tabs are empty */}
                  <motion.span
                    className={`absolute inset-0 rounded-[64px] bg-forest ${i < active ? "transition-transform duration-500 ease-out" : ""}`}
                    style={{ x: i === active ? barX : i < active ? "0%" : "-100%" }}
                  />
                </span>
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
