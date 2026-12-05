import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale } from "@/i18n/config";

/*
 * Pages live under app/[locale]. English keeps clean URLs ("/contact" is served from /en/contact);
 * other languages carry their prefix ("/ar/contact").
 */
export function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const first = pathname.split("/")[1];

  // "/ar/…": served as is
  if (isLocale(first) && first !== DEFAULT_LOCALE) return NextResponse.next();

  // "/en/…": send to the clean URL so each page has one address
  if (first === DEFAULT_LOCALE) {
    const url = req.nextUrl.clone();
    url.pathname = pathname.slice(DEFAULT_LOCALE.length + 1) || "/";
    return NextResponse.redirect(url, 308);
  }

  // A visitor who picked another language in the switcher goes back to it
  const saved = req.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(saved) && saved !== DEFAULT_LOCALE) {
    const url = req.nextUrl.clone();
    url.pathname = `/${saved}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url, 307);
  }

  const url = req.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${pathname}`;
  url.search = search;
  return NextResponse.rewrite(url);
}

export const config = {
  // Everything except API routes, Next internals and files with an extension (images, favicon, …)
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};

