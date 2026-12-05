"use client";

import { createContext, useContext, useMemo, type ReactNode } from "react";
import { dirOf, localePath, type Locale } from "./config";
import type { Dict } from "./en";

type I18n = {
  locale: Locale;
  dir: "ltr" | "rtl";
  t: Dict;
  /** Site path for the current language: lp("/contact") → "/ar/contact" on Arabic pages. */
  lp: (path: string) => string;
};

const Ctx = createContext<I18n | null>(null);

/** Gives client components the current language and its text. Set once per page by the [locale] layout. */
export function I18nProvider({ locale, dict, children }: { locale: Locale; dict: Dict; children: ReactNode }) {
  const value = useMemo<I18n>(
    () => ({ locale, dir: dirOf(locale), t: dict, lp: (p: string) => localePath(locale, p) }),
    [locale, dict],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n must be used inside <I18nProvider>");
  return v;
}
