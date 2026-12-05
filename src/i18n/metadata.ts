import type { Metadata } from "next";
import { DEFAULT_LOCALE, LOCALES, isLocale, localePath, type Locale } from "./config";
import { getDictionary, type Dict } from ".";

/** Reads the [locale] route param (always valid here: the layout 404s anything else). */
export async function localeOf(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  return isLocale(locale) ? locale : DEFAULT_LOCALE;
}

/** Title, description and the hreflang links that tell search engines about the other language. */
export async function pageMetadata(
  params: Promise<{ locale: string }>,
  path: string,
  pick: (m: Dict["meta"]) => { title: string; description: string },
): Promise<Metadata> {
  const locale = await localeOf(params);
  const languages = Object.fromEntries(LOCALES.map((l) => [l, localePath(l, path)]));
  return {
    ...pick(getDictionary(locale).meta),
    alternates: { canonical: localePath(locale, path), languages: { ...languages, "x-default": path } },
  };
}
