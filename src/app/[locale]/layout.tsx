import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IBM_Plex_Sans_Arabic, Inter, Manrope, Noto_Kufi_Arabic, Plus_Jakarta_Sans } from "next/font/google";
import { I18nProvider } from "@/i18n/I18nProvider";
import { getDictionary } from "@/i18n";
import { LOCALES, dirOf, isLocale } from "@/i18n/config";
import "../globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800"],
});

// Arabic faces. Only the Arabic subset is loaded and not preloaded, so English pages never download them.
const arabicHeading = Noto_Kufi_Arabic({
  variable: "--font-ar-heading",
  subsets: ["arabic"],
  weight: ["500", "600", "700", "800"],
  preload: false,
});

const arabicBody = IBM_Plex_Sans_Arabic({
  variable: "--font-ar-body",
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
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
