"use client";

import Image from "next/image";
import { AnimatePresence, motion, useInView, useReducedMotion } from "motion/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { EASE } from "./motion";

/*
 * Phone version of the hero demo. The desktop demo is a 1054px-wide scene that shrinks to about a
 * third on a phone, which makes its text unreadable. This tells the same story at full size:
 * the three channels on top flow into the Qorloop hub, which feeds the four results below
 * (orders, ERP, stock, analytics). The highlight walks through the results with an order badge,
 * and the counters keep ticking. Pauses off screen; static with reduced motion.
 */

const CHANNELS = [
  { name: "Talabat", logo: "/figma/hero/talabat.svg" },
  { name: "Snoonu", logo: "/figma/hero/snoonu.svg", tag: "Snoonu" },
  { name: "Rafeeq", logo: "/figma/hero/rafeeq.svg", tag: "Rafeeq" },
];

const OUTPUTS = [
  { title: "Orders", sub: "One live queue", icon: "/figma/hero/cart.svg", full: true, unit: "today" },
  { title: "Checkout", sub: "Posted to your ERP", icon: "/figma/hero/checkout.svg", unit: "in ERP" },
  { title: "Live inventory", sub: "Stock synced", icon: "/figma/hero/stack.svg", unit: "SKUs" },
  { title: "Analytics", sub: "Every channel", icon: "/figma/hero/signal.svg", unit: "today" },
];

const BADGES = ["Accepted · #1048", "Posted · INV-2291", "Stock −3 · synced", "+QAR 86 today"];
const CAPTIONS = ["Order #1048 received", "Posted to your ERP", "Stock synced everywhere", "Sales updated"];

const STEP_MS = 1800;
const TOP_H = 46; // channels → hub connector height
const BOTTOM_H = 30; // hub → results connector height

function ChannelLogo({ c, size }: { c: (typeof CHANNELS)[number]; size: number }) {
  return (
    <span className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <Image src={c.logo} alt="" width={size} height={size} className="absolute inset-0 size-full" />
      {c.tag && (
        <span className="relative leading-none font-bold text-white" style={{ fontSize: size * 0.2 }}>
          {c.tag}
        </span>
      )}
    </span>
  );
}

/** Curved connectors with packets travelling along them (CSS offset-path, so the GPU animates them). */
function Connectors({ width, from, to, height, active, reverse }: { width: number; from: number[]; to: number[]; height: number; active: boolean; reverse?: boolean }) {
  if (!width) return <div style={{ height }} />;
  const paths = from.flatMap((f) =>
    to.map((t) => {
      const x1 = f * width;
      const x2 = t * width;
      return `M${x1} 0 C ${x1} ${height * 0.6}, ${x2} ${height * 0.4}, ${x2} ${height}`;
    }),
  );
  return (
    <div className="relative" style={{ height }} aria-hidden>
      <svg className="absolute inset-0 overflow-visible" width={width} height={height}>
        {paths.map((d) => (
          <path key={d} d={d} fill="none" stroke="#0b6b45" strokeOpacity={0.35} strokeWidth={1.5} />
        ))}
      </svg>
      {active &&
        paths.map((d, i) => (
          <span
            key={d}
            className="packet size-[6px] rounded-full bg-[#23cb89] shadow-[0_0_6px_rgba(35,203,137,0.9)]"
            style={{
              offsetPath: `path("${d}")`,
              ["--dur" as string]: "1.6s",
              ["--delay" as string]: `${(reverse ? -i : i) * -0.45}s`,
            }}
          />
        ))}
    </div>
  );
}

export function HeroPhoneDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.3 });
  const reduce = useReducedMotion();
  const [width, setWidth] = useState(0);
  const [step, setStep] = useState(0);

  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const running = inView && !reduce;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setStep((s) => s + 1), STEP_MS);
    return () => clearInterval(id);
  }, [running]);

  const hi = step % OUTPUTS.length;
  const metrics = [
    (1271 + step).toLocaleString("en-US"),
    String(312 + Math.floor(step / 2)),
    "142",
    `QAR ${(48120 + step * 86).toLocaleString("en-US")}`,
  ];

  return (
    <div
      ref={ref}
      className="overflow-hidden rounded-2xl border border-[#cacaca] bg-white shadow-[0_30px_60px_-30px_rgba(0,48,48,0.5)]"
    >
      {/* browser bar */}
      <div className="flex items-center gap-3 px-3 py-2.5">
        <Image src="/figma/hero/traffic-lights.svg" alt="" width={59} height={12} className="h-[9px] w-[45px]" />
        <div className="flex h-6 min-w-0 flex-1 items-center justify-center rounded-md border-[0.5px] border-[#c2c2c2] px-2 text-[11px] font-medium text-[#525252]">
          <span className="truncate">yourstore.qorloop.com</span>
        </div>
      </div>

      <div className="relative mx-2 mb-2 overflow-hidden rounded-lg border border-[#ccc] bg-[#e2fff1] px-3 pt-3.5 pb-4">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-70" />
        <div ref={bodyRef} className="relative">
          <p className="font-heading text-[10px] font-extrabold tracking-[0.6px] text-[#4f4f4f]">SALES CHANNELS</p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {CHANNELS.map((c, i) => (
              <motion.div
                key={c.name}
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE, delay: 0.3 + i * 0.1 }}
                className={`relative flex h-11 items-center gap-1 rounded-lg border bg-white px-1.5 transition-[border-color,box-shadow] duration-500 ${
                  hi === 0 && i === 0 ? "border-forest shadow-[0_0_0_3px_rgba(35,203,137,0.22)]" : "border-[#d2d2d2]"
                }`}
              >
                <ChannelLogo c={c} size={20} />
                <span className="truncate text-[11.5px] font-semibold text-black">{c.name}</span>
                <span className="absolute top-1 end-1 flex size-[6px]">
                  <span className="absolute inset-0 animate-ping rounded-full bg-live/60" />
                  <span className="relative size-[6px] rounded-full bg-live" />
                </span>
              </motion.div>
            ))}
          </div>

          <Connectors width={width} from={[1 / 6, 1 / 2, 5 / 6]} to={[1 / 2]} height={TOP_H} active={running} />

          {/* hub */}
          <div className="flex flex-col items-center">
            <div className="relative flex size-[54px] items-center justify-center rounded-[14px] border-2 border-forest bg-white shadow-[0_10px_24px_-10px_rgba(11,107,69,0.6)]">
              {running && <span key={step} className="animate-ring absolute inset-[-4px] rounded-[16px] border-2 border-[#23cb89]" />}
              <Image src="/figma/hero/q-tile.png" alt="Qorloop" width={52} height={51} className="size-[30px]" />
            </div>
            <div className="mt-1.5 h-4 text-[11px] font-medium text-black">
              <AnimatePresence mode="wait" initial={false}>
                <motion.p
                  key={hi}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.25 }}
                >
                  {CAPTIONS[hi]}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          <Connectors width={width} from={[1 / 2]} to={[1 / 4, 3 / 4]} height={BOTTOM_H} active={running} reverse />

          <p className="font-heading text-[10px] font-extrabold tracking-[0.6px] text-[#4f4f4f]">YOUR OPERATION</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {OUTPUTS.map((o, j) => (
              <motion.div
                key={o.title}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, ease: EASE, delay: 0.5 + j * 0.08 }}
                className={`rounded-lg border bg-white p-2.5 transition-[border-color,box-shadow] duration-500 ${
                  hi === j
                    ? "border-forest shadow-[0_0_0_3px_rgba(35,203,137,0.22),0_10px_22px_-12px_rgba(11,107,69,0.5)]"
                    : "border-[#d2d2d2]"
                }`}
              >
                <div className="flex items-center gap-2">
                  {o.full ? (
                    <Image src={o.icon} alt="" width={26} height={26} className="size-[26px] shrink-0" />
                  ) : (
                    <span className="flex size-[26px] shrink-0 items-center justify-center rounded-[5px] bg-forest">
                      <Image src={o.icon} alt="" width={13} height={13} />
                    </span>
                  )}
                  <p className="truncate text-[12px] font-semibold text-black">{o.title}</p>
                </div>
                <p className="mt-2 text-[14px] leading-5 font-bold whitespace-nowrap text-black tabular-nums">
                  {metrics[j]} <span className="text-[9.5px] font-medium text-[#8a8a8a] max-[359px]:hidden">{o.unit}</span>
                </p>
                <div className="mt-1 h-[18px]">
                  {hi === j && running ? (
                    <motion.span
                      key={step}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="inline-block max-w-full truncate rounded-full bg-[#e3f5e6] px-2 py-[2px] text-[10px] font-semibold text-[#1d7a37]"
                    >
                      {BADGES[j]}
                    </motion.span>
                  ) : (
                    <p className="truncate text-[11px] text-[#6e6e6e]">{o.sub}</p>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
