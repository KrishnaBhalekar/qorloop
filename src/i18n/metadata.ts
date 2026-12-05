import type { Metadata } from "next";
import { DEFAULT_LOCALE, LOCALES, isLocale, localePath, type Locale } from "./config";
import { getDictionary, type Dict } from ".";
import { OG_IMAGE, SITE_NAME } from "@/lib/site";

/** Reads the [locale] route param (always valid here: the layout 404s anything else). */
export async function localeOf(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  return isLocale(locale) ? locale : DEFAULT_LOCALE;
}

const OG_LOCALE: Record<Locale, string> = { en: "en_US", ar: "ar_QA" };

/**
 * Title, description, hreflang links to the other language, and the card shown when the page is
 * shared. Next.js replaces (not merges) openGraph per page, so every page builds the full set here.
 */
export async function pageMetadata(
  params: Promise<{ locale: string }>,
  path: string,
  pick: (m: Dict["meta"]) => { title: string; description: string },
): Promise<Metadata> {
  const locale = await localeOf(params);
  const { title, description } = pick(getDictionary(locale).meta);
  const url = localePath(locale, path);
  const languages = Object.fromEntries(LOCALES.map((l) => [l, localePath(l, path)]));
  return {
    title,
    description,
    alternates: { canonical: url, languages: { ...languages, "x-default": path } },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url,
      locale: OG_LOCALE[locale],
      alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
  };
}
