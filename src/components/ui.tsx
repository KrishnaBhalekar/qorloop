import Image from "next/image";
import type { ReactNode } from "react";

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(" ");

/* ---------- Buttons ---------- */

function Arrow() {
  return (
    <Image
      src="/figma/arrow-right.svg"
      alt=""
      width={16}
      height={16}
      className="transition-transform duration-300 group-hover:translate-x-1"
    />
  );
}

/** Mint "Book a demo" button — 154×48, radius 10, white bottom border. */
export function PrimaryButton({
  children = "Book a demo",
  href = "#demo",
  className,
}: {
  children?: ReactNode;
  href?: string;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={cx(
        "group relative inline-flex h-12 min-w-[154px] items-center justify-center gap-2 overflow-hidden rounded-[10px] border-b border-white bg-mint px-4 text-sm font-semibold text-btn-ink",
        "transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-8px_rgba(109,249,186,0.7)]",
        className,
      )}
    >
      {/* shine sweep on hover */}
      <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/50 opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
      <span className="relative whitespace-nowrap">{children}</span>
      <span className="relative">
        <Arrow />
      </span>
    </a>
  );
}

/** White secondary button with arrow ("See how it works"). */
export function SecondaryButton({
  children,
  href = "#how",
  className,
}: {
  children: ReactNode;
  href?: string;
  className?: string;
}) {
  return (
    <a
      href={href}
      className={cx(
        "group inline-flex h-12 items-center justify-center gap-2 rounded-[10px] bg-white px-2.5 text-sm font-semibold text-btn-ink",
        "transition-[transform,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-[0_10px_30px_-10px_rgba(255,255,255,0.6)]",
        className,
      )}
    >
      <span className="whitespace-nowrap">{children}</span>
      <Arrow />
    </a>
  );
}

/* ---------- Section tag (pill above headings) ---------- */

export function SectionTag({
  children,
  tone = "dark",
  className,
}: {
  children: ReactNode;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <span
      className={cx(
        "inline-flex h-[37px] items-center justify-center rounded-[10px] px-[18px] font-heading text-sm leading-[19.5px] tracking-[1.04px] whitespace-nowrap",
        tone === "dark"
          ? "border border-forest bg-teal font-bold text-white"
          : "bg-white font-extrabold text-forest-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}

/* ---------- Headings ---------- */

export function SectionHeading({
  children,
  tone = "dark",
  className,
}: {
  children: ReactNode;
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <h2
      className={cx(
        "font-heading text-[34px] leading-[1.15] font-extrabold tracking-[-1.32px] sm:text-[42px] lg:text-[50px] lg:leading-[58.4px]",
        tone === "dark" ? "text-ink" : "text-white tracking-[-1.26px]",
        className,
      )}
    >
      {children}
    </h2>
  );
}

/* ---------- Icon tile (mint rounded square, 78×70) ---------- */

export function IconTile({
  src,
  size,
  className,
  pale,
}: {
  src: string;
  size: number;
  className?: string;
  pale?: boolean;
}) {
  return (
    <span
      className={cx(
        "inline-flex h-[70px] w-[78px] shrink-0 items-center justify-center rounded-[20px] border border-white transition-transform duration-500 ease-out-expo group-hover:scale-105 group-hover:-rotate-3",
        pale ? "bg-mint-pale" : "bg-mint",
        className,
      )}
    >
      <Image src={src} alt="" width={size} height={size} style={{ width: size, height: "auto" }} />
    </span>
  );
}

/* ---------- Feature item: icon tile + title + text (used on dark panels) ---------- */

export function Feature({
  icon,
  iconSize,
  title,
  text,
  className,
  textWidth = 213,
  pale,
}: {
  icon: string;
  iconSize: number;
  title: string;
  text: string;
  className?: string;
  textWidth?: number;
  pale?: boolean;
}) {
  return (
    <div className={cx("group flex items-center gap-4 text-white", className)}>
      <IconTile src={icon} size={iconSize} pale={pale} />
      <div className="flex flex-col gap-[5px]" style={{ maxWidth: textWidth }}>
        <p className="text-lg leading-[23.5px] font-semibold">{title}</p>
        <p className="text-xs leading-[18px] text-white/90">{text}</p>
      </div>
    </div>
  );
}

/* ---------- Check line under sections ---------- */

export function CheckLine({ children, light }: { children: ReactNode; light?: boolean }) {
  return (
    <p
      className={cx(
        "flex items-center justify-center gap-[5px] text-center text-sm font-semibold",
        light ? "text-white" : "text-teal",
      )}
    >
      <Image src="/figma/check-circle.svg" alt="" width={21} height={21} className="shrink-0" />
      {children}
    </p>
  );
}

export { cx };
