/** Site languages. English is served without a prefix (/contact); Arabic under /ar (/ar/contact). */
export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

/** Remembers the language a visitor picked in the switcher, so "/" takes them back to it. */
export const LOCALE_COOKIE = "qorloop_locale";

export const isLocale = (s: string | undefined): s is Locale => !!s && (LOCALES as readonly string[]).includes(s);
export const dirOf = (l: Locale) => (l === "ar" ? "rtl" : "ltr");

/**
 * Turns a site path into the same path for `locale`:
 * "/contact" → "/ar/contact", "/" → "/ar", "/#stock" → "/ar#stock". Pure hashes ("#stock") stay as they are.
 */
export function localePath(locale: Locale, path: string) {
  if (locale === DEFAULT_LOCALE || !path.startsWith("/")) return path;
  if (path === "/") return `/${locale}`;
  if (path.startsWith("/#")) return `/${locale}${path.slice(1)}`;
  return `/${locale}${path}`;
}

/** Drops the language prefix: "/ar/contact" → "/contact", "/ar" → "/". */
export function stripLocale(pathname: string) {
  for (const l of LOCALES) {
    if (l === DEFAULT_LOCALE) continue;
    if (pathname === `/${l}`) return "/";
    if (pathname.startsWith(`/${l}/`)) return pathname.slice(l.length + 1);
  }
  return pathname;
}

/** Fills "{name}" placeholders. */
export const fmt = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? `{${k}}`));
