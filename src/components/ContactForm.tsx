"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { EASE } from "./motion";
import { DEFAULT_COUNTRY, OTHER_COUNTRIES, OTHER_COUNTRIES_AR, PRIORITY_COUNTRIES, ALL_COUNTRIES } from "@/lib/countries";
import { LIMITS, REASONS, latinDigits, validateContact, type ContactErrors, type ContactInput } from "@/lib/contact";
import { useI18n } from "@/i18n/I18nProvider";
import { fmt } from "@/i18n/config";
import { scrollPageTo } from "@/lib/scroll";

const EMPTY: ContactInput = {
  firstName: "",
  lastName: "",
  email: "",
  country: DEFAULT_COUNTRY,
  phone: "",
  company: "",
  reason: "demo",
  reasonOther: "",
  message: "",
  website: "",
};

const ORDER: (keyof ContactInput)[] = ["firstName", "lastName", "email", "phone", "company", "reason", "reasonOther", "message"];

const inputBase =
  "h-12 w-full rounded-[10px] border bg-white px-4 text-[15px] text-ink placeholder:text-[#9aa5a0] outline-none transition-[border-color,box-shadow] duration-200";
const ring = (bad?: string) =>
  bad
    ? "border-[#d64545] focus:shadow-[0_0_0_4px_rgba(214,69,69,0.15)]"
    : "border-[#d5ddd9] hover:border-[#b8c6bf] focus:border-forest focus:shadow-[0_0_0_4px_rgba(109,249,186,0.35)]";

const rise = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE, delay: 0.15 + i * 0.05 } }),
};

function Field({
  label,
  required,
  error,
  htmlFor,
  hint,
  i,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  htmlFor?: string;
  hint?: ReactNode;
  i: number;
  children: ReactNode;
}) {
  return (
    <motion.div variants={rise} custom={i} className="flex flex-col">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
          {label}
          {required && <span className="ms-0.5 text-[#d64545]">*</span>}
        </label>
        {hint}
      </div>
      {children}
      <AnimatePresence initial={false}>
        {error && (
          <motion.p
            role="alert"
            initial={{ opacity: 0, height: 0, y: -4 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: EASE }}
            className="overflow-hidden pt-1.5 text-[13px] text-[#c03a3a]"
          >
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/** Smooth-scroll so `el` sits just below the sticky navbar, if it's hidden behind it or off screen. */
function bringIntoView(el: HTMLElement | null | undefined) {
  if (!el) return;
  const top = el.getBoundingClientRect().top;
  if (top >= 110 && top < window.innerHeight - 80) return;
  scrollPageTo(window.scrollY + top - 130);
}

export function ContactForm({ className }: { className?: string }) {
  const { t, locale, lp } = useI18n();
  const f = t.form;
  const check = (x: ContactInput) => validateContact(x, t.errors);
  const otherCountries = locale === "ar" ? OTHER_COUNTRIES_AR : OTHER_COUNTRIES;
  const countryName = (c: (typeof ALL_COUNTRIES)[number]) => (locale === "ar" ? c.nameAr : c.name);
  const cardRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const id = (k: string) => `${uid}-${k}`;
  const formRef = useRef<HTMLFormElement>(null);
  const [v, setV] = useState<ContactInput>(EMPTY);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactInput, boolean>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [serverError, setServerError] = useState("");
  const [sentTo, setSentTo] = useState({ name: "", email: "" });

  const country = ALL_COUNTRIES.find((c) => c.iso === v.country) ?? ALL_COUNTRIES[0];

  const set = <K extends keyof ContactInput>(k: K, val: ContactInput[K]) => {
    const next = { ...v, [k]: val };
    setV(next);
    // once a field has been touched, re-check it as the visitor types so errors clear right away
    if (touched[k] || errors[k]) setErrors((e) => ({ ...e, [k]: check(next)[k] }));
  };
  const blur = (k: keyof ContactInput) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors((e) => ({ ...e, [k]: check(v)[k] }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setServerError("");
    const found = check(v);
    setErrors(found);
    setTouched(Object.fromEntries(ORDER.map((k) => [k, true])));
    const first = ORDER.find((k) => found[k]);
    if (first) {
      const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
      el?.focus({ preventScroll: true });
      bringIntoView(el);
      return;
    }

    setStatus("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...v, locale }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.errors) setErrors(data.errors);
        const se = f.serverErrors;
        setServerError(
          { 422: se.check, 429: se.tooMany, 500: se.unavailable, 502: se.failed }[res.status as 422 | 429 | 500 | 502] ?? se.generic,
        );
        setStatus("idle");
        return;
      }
      setSentTo({ name: v.firstName.trim(), email: v.email.trim() });
      setStatus("sent");
      setV(EMPTY);
      setTouched({});
      setErrors({});
    } catch {
      setServerError(f.serverErrors.network);
      setStatus("idle");
    }
  }

  // the thank-you card is shorter than the form: bring it into view so it isn't left above the fold
  useEffect(() => {
    if (status === "sent") bringIntoView(cardRef.current);
  }, [status]);

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 40, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: 0.9, ease: EASE, delay: 0.2 }}
      className={`relative overflow-hidden rounded-[20px] bg-white p-6 shadow-[0_40px_80px_-30px_rgba(0,30,30,0.55)] sm:p-9 ${className ?? ""}`}
    >
      <AnimatePresence mode="wait" initial={false}>
        {status === "sent" ? (
          <motion.div
            key="sent"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="flex min-h-[560px] flex-col items-center justify-center text-center"
            role="status"
          >
            <svg width="84" height="84" viewBox="0 0 84 84" aria-hidden>
              <motion.circle
                cx="42"
                cy="42"
                r="38"
                fill="#e8fbf2"
                stroke="#0b6b45"
                strokeWidth="3"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.7, ease: EASE }}
              />
              <motion.path
                d="M27 43 l10 10 l20 -22"
                fill="none"
                stroke="#0b6b45"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, ease: EASE, delay: 0.55 }}
              />
            </svg>
            <h2 className="mt-6 font-heading text-[28px] font-extrabold text-teal">{fmt(f.thanks, { name: sentTo.name })}</h2>
            <p className="mt-3 max-w-[380px] text-[15px] leading-6 text-muted">
              {f.sentA}{" "}
              <bdi className="font-semibold text-ink">{sentTo.email}</bdi>
              {f.sentB}
            </p>
            <button
              type="button"
              onClick={() => setStatus("idle")}
              className="mt-8 rounded-[10px] border border-[#d5ddd9] px-5 py-2.5 text-sm font-semibold text-btn-ink transition-colors hover:border-forest hover:text-forest"
            >
              {f.another}
            </button>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            ref={formRef}
            onSubmit={submit}
            noValidate
            initial="hidden"
            animate="show"
            exit={{ opacity: 0, y: -12, transition: { duration: 0.3 } }}
            className="flex flex-col gap-5"
          >
            <motion.div variants={rise} custom={0}>
              <h2 className="font-heading text-[26px] font-extrabold text-teal">{f.title}</h2>
              <p className="mt-1.5 text-[15px] text-muted">{f.subtitle}</p>
            </motion.div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field i={1} label={f.firstName} required htmlFor={id("first")} error={errors.firstName}>
                <input
                  id={id("first")}
                  data-field="firstName"
                  autoComplete="given-name"
                  maxLength={LIMITS.name}
                  value={v.firstName}
                  onChange={(e) => set("firstName", e.target.value)}
                  onBlur={() => blur("firstName")}
                  aria-invalid={!!errors.firstName}
                  className={`${inputBase} ${ring(errors.firstName)}`}
                />
              </Field>
              <Field i={2} label={f.lastName} required htmlFor={id("last")} error={errors.lastName}>
                <input
                  id={id("last")}
                  data-field="lastName"
                  autoComplete="family-name"
                  maxLength={LIMITS.name}
                  value={v.lastName}
                  onChange={(e) => set("lastName", e.target.value)}
                  onBlur={() => blur("lastName")}
                  aria-invalid={!!errors.lastName}
                  className={`${inputBase} ${ring(errors.lastName)}`}
                />
              </Field>
            </div>

            <Field i={3} label={f.email} required htmlFor={id("email")} error={errors.email}>
              <input
                id={id("email")}
                data-field="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                dir="ltr"
                placeholder={f.emailPlaceholder}
                maxLength={LIMITS.email}
                value={v.email}
                onChange={(e) => set("email", e.target.value)}
                onBlur={() => blur("email")}
                aria-invalid={!!errors.email}
                className={`${inputBase} ${ring(errors.email)} rtl:text-right`}
              />
            </Field>

            <Field i={4} label={f.phone} required htmlFor={id("phone")} error={errors.phone}>
              {/* country code + number share one outlined control; phone numbers read left to right in every language */}
              <div
                dir="ltr"
                className={`flex h-12 overflow-hidden rounded-[10px] border bg-white transition-[border-color,box-shadow] duration-200 focus-within:border-forest focus-within:shadow-[0_0_0_4px_rgba(109,249,186,0.35)] ${
                  errors.phone ? "border-[#d64545]" : "border-[#d5ddd9] hover:border-[#b8c6bf]"
                }`}
              >
                <div className="relative flex shrink-0 items-center gap-1.5 border-r border-[#e3e9e6] bg-[#f4f8f6] pr-3 pl-3.5 text-[15px] font-semibold text-ink">
                  <span className="font-sans text-[11px] font-bold tracking-wide text-muted">{country.iso}</span>
                  <span>{country.dial}</span>
                  <svg width="10" height="6" viewBox="0 0 10 6" aria-hidden className="ml-0.5 text-muted">
                    <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" />
                  </svg>
                  {/* the real control: a native select laid over the label, so it stays keyboard/screen-reader friendly */}
                  <select
                    aria-label={f.countryCode}
                    value={v.country}
                    onChange={(e) => set("country", e.target.value)}
                    className="absolute inset-0 cursor-pointer opacity-0"
                  >
                    <optgroup label={f.gulf}>
                      {PRIORITY_COUNTRIES.map((c) => (
                        <option key={c.iso} value={c.iso}>
                          {countryName(c)} ({c.dial})
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={f.allCountries}>
                      {otherCountries.map((c) => (
                        <option key={c.iso} value={c.iso}>
                          {countryName(c)} ({c.dial})
                        </option>
                      ))}
                    </optgroup>
                  </select>
                </div>
                <input
                  id={id("phone")}
                  data-field="phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  placeholder="5555 1234"
                  maxLength={20}
                  value={v.phone}
                  onChange={(e) => set("phone", latinDigits(e.target.value).replace(/[^\d\s\-()]/g, ""))}
                  onBlur={() => blur("phone")}
                  aria-invalid={!!errors.phone}
                  className="min-w-0 flex-1 bg-transparent px-4 text-[15px] text-ink outline-none placeholder:text-[#9aa5a0]"
                />
              </div>
            </Field>

            <Field i={5} label={f.company} required htmlFor={id("company")} error={errors.company}>
              <input
                id={id("company")}
                data-field="company"
                autoComplete="organization"
                maxLength={LIMITS.company}
                value={v.company}
                onChange={(e) => set("company", e.target.value)}
                onBlur={() => blur("company")}
                aria-invalid={!!errors.company}
                className={`${inputBase} ${ring(errors.company)}`}
              />
            </Field>

            <Field i={6} label={f.reason} required error={errors.reason}>
              <div role="radiogroup" aria-label={f.reason} className="grid gap-2.5 sm:grid-cols-2">
                {REASONS.map((r) => {
                  const on = v.reason === r.id;
                  return (
                    <label
                      key={r.id}
                      className={`flex cursor-pointer items-center gap-3 rounded-[10px] border px-3.5 py-3 text-[15px] transition-[border-color,background-color,box-shadow] duration-200 has-[:focus-visible]:shadow-[0_0_0_4px_rgba(109,249,186,0.35)] ${
                        on ? "border-forest bg-[#effbf5] text-ink" : "border-[#d5ddd9] text-[#3a3a3a] hover:border-[#b8c6bf]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="reason"
                        value={r.id}
                        data-field={r.id === "demo" ? "reason" : undefined}
                        checked={on}
                        onChange={() => set("reason", r.id)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden
                        className={`flex size-[18px] shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                          on ? "border-forest" : "border-[#b8c6bf]"
                        }`}
                      >
                        <motion.span
                          className="size-2 rounded-full bg-forest"
                          initial={false}
                          animate={{ scale: on ? 1 : 0 }}
                          transition={{ duration: 0.2, ease: EASE }}
                        />
                      </span>
                      {f.reasons[r.id]}
                    </label>
                  );
                })}
              </div>
              <AnimatePresence initial={false}>
                {v.reason === "other" && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <div className="pt-3">
                      <input
                        data-field="reasonOther"
                        aria-label={f.specify}
                        placeholder={f.specify}
                        maxLength={LIMITS.reasonOther}
                        value={v.reasonOther}
                        onChange={(e) => set("reasonOther", e.target.value)}
                        onBlur={() => blur("reasonOther")}
                        aria-invalid={!!errors.reasonOther}
                        className={`${inputBase} ${ring(errors.reasonOther)}`}
                      />
                      {errors.reasonOther && (
                        <p role="alert" className="pt-1.5 text-[13px] text-[#c03a3a]">
                          {errors.reasonOther}
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Field>

            <Field
              i={7}
              label={f.message}
              htmlFor={id("message")}
              error={errors.message}
              hint={
                <span className="text-xs text-[#9aa5a0]">
                  {f.optional} · {v.message.length}/{LIMITS.message}
                </span>
              }
            >
              <textarea
                id={id("message")}
                data-field="message"
                rows={4}
                maxLength={LIMITS.message}
                placeholder={f.messagePlaceholder}
                value={v.message}
                onChange={(e) => set("message", e.target.value)}
                onBlur={() => blur("message")}
                className={`${inputBase} h-auto resize-none py-3 leading-6 ${ring(errors.message)}`}
              />
            </Field>

            {/* honeypot: hidden from people, tempting for bots */}
            <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
              <label>
                Website
                <input tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => set("website", e.target.value)} />
              </label>
            </div>

            <AnimatePresence>
              {serverError && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-[10px] border border-[#f1c6c6] bg-[#fdf2f2] px-4 py-3 text-sm text-[#a33030]"
                >
                  {serverError}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.div variants={rise} custom={8} className="flex flex-col gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[13px] leading-5 text-muted sm:max-w-[300px]">
                {f.consentA}{" "}
                <Link href={lp("/terms")} className="font-semibold text-forest underline-offset-4 hover:underline">
                  {f.consentLink}
                </Link>
                {f.consentB}
              </p>
              <button
                type="submit"
                disabled={status === "sending"}
                className="group relative inline-flex h-12 min-w-[170px] items-center justify-center gap-2 overflow-hidden rounded-[10px] border-b border-white bg-mint px-6 text-sm font-semibold text-btn-ink transition-[box-shadow,background-color,opacity] duration-300 hover:bg-[#7dfbc3] hover:shadow-[0_8px_24px_-12px_rgba(11,107,69,0.5)] disabled:cursor-wait disabled:opacity-80"
              >
                <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 -skew-x-12 bg-white/50 opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />
                {status === "sending" ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-btn-ink border-t-transparent" />
                    <span className="relative">{f.sending}</span>
                  </>
                ) : (
                  <>
                    <span className="relative">{f.submit}</span>
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden className="relative transition-transform duration-300 group-hover:translate-x-0.5 rtl:-scale-x-100 rtl:group-hover:-translate-x-0.5">
                      <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </>
                )}
              </button>
            </motion.div>
          </motion.form>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
