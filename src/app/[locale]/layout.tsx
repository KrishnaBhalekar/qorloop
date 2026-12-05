import type { Metadata } from "next";
import { notFound } from "next/navigation";
import localFont from "next/font/local";
import { I18nProvider } from "@/i18n/I18nProvider";
import { getDictionary } from "@/i18n";
import { LOCALES, dirOf, isLocale } from "@/i18n/config";
import "../globals.css";

// Fonts are stored in src/fonts (from Google Fonts, SIL Open Font License) so the build never
// downloads them: Google's font service failed on Vercel's build machines.

const manrope = localFont({
  variable: "--font-manrope",
  src: "../../fonts/manrope-latin-var.woff2",
  weight: "500 800",
});

const inter = localFont({
  variable: "--font-inter",
  src: "../../fonts/inter-latin-var.woff2",
  weight: "400 700",
});

const jakarta = localFont({
  variable: "--font-plus-jakarta",
  src: "../../fonts/plus-jakarta-sans-latin-var.woff2",
  weight: "400 800",
});

// Arabic faces: not preloaded, so English pages never download them.
const arabicHeading = localFont({
  variable: "--font-ar-heading",
  src: "../../fonts/noto-kufi-arabic-arabic-var.woff2",
  weight: "500 800",
  preload: false,
});

const arabicBody = localFont({
  variable: "--font-ar-body",
  src: [
    { path: "../../fonts/ibm-plex-sans-arabic-arabic-400.woff2", weight: "400" },
    { path: "../../fonts/ibm-plex-sans-arabic-arabic-500.woff2", weight: "500" },
    { path: "../../fonts/ibm-plex-sans-arabic-arabic-600.woff2", weight: "600" },
    { path: "../../fonts/ibm-plex-sans-arabic-arabic-700.woff2", weight: "700" },
  ],
  preload: false,
});

/** Absolute base for canonical/alternate links. */
const SITE_URL =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

export const metadata: Metadata = { metadataBase: new URL(SITE_URL) };

// Both languages are pre-rendered; any other /xx prefix is a 404.
export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  return (
    // Font variables live on <html> so Tailwind's :root theme tokens (--font-heading etc.) can resolve them.
    <html
      lang={locale}
      dir={dirOf(locale)}
      className={`${manrope.variable} ${inter.variable} ${jakarta.variable} ${arabicHeading.variable} ${arabicBody.variable}`}
    >
      <body>
        <I18nProvider locale={locale} dict={getDictionary(locale)}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
