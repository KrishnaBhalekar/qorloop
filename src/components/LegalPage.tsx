import Image from "next/image";
import Link from "next/link";
import { Footer } from "./Sections";
import { getDictionary } from "@/i18n";
import { localePath, type Locale } from "@/i18n/config";
import type { LegalDoc, Rich } from "@/i18n/legal";

/** Shared layout for the legal pages (/terms, /security): teal header, readable text column, site footer. */
export function LegalPage({ locale, doc }: { locale: Locale; doc: LegalDoc }) {
  const t = getDictionary(locale);
  const home = localePath(locale, "/");
  const rich = (r: Rich) =>
    r.map((part, i) =>
      typeof part === "string" ? (
        part
      ) : (
        <Link key={i} href={localePath(locale, part.href)}>
          {part.text}
        </Link>
      ),
    );

  return (
    <main className="min-h-screen bg-white">
      <header className="bg-teal px-4 pt-6 pb-16 lg:px-[46px] lg:pb-20">
        <div className="mx-auto flex max-w-[1347px] items-center justify-between">
          <Link href={home} aria-label={t.nav.home} className="relative block h-[44px] w-[160px] shrink-0 overflow-hidden">
            <Image
              src="/figma/logo.png"
              alt="Qorloop"
              width={2172}
              height={724}
              priority
              className="absolute top-[-8.19%] left-0 h-[121.17%] w-full max-w-none"
            />
          </Link>
          <Link href={home} className="-my-2 py-3 text-sm font-semibold text-white transition-colors hover:text-mint">
            {t.legal.back}
          </Link>
        </div>
        <div className="mx-auto mt-14 max-w-[760px]">
          <p className="text-sm font-semibold tracking-wide text-mint">{t.legal.label}</p>
          <h1 className="mt-3 font-heading text-4xl font-extrabold text-white lg:text-5xl">{doc.title}</h1>
          <p className="mt-4 text-base leading-7 text-body-light">{doc.intro}</p>
          <p className="mt-6 text-xs text-white/60">
            {t.legal.updated} {doc.updated}
          </p>
        </div>
      </header>

      <article className="mx-auto max-w-[760px] px-4 py-14 text-[15px] leading-7 text-muted [&_a]:font-semibold [&_a]:text-forest [&_a]:underline-offset-4 hover:[&_a]:underline [&_h2]:mt-10 [&_h2]:mb-3 [&_h2]:font-heading [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-ink [&_li]:mt-2 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:ps-5">
        {doc.blocks.map((b, i) =>
          "h" in b ? (
            <h2 key={i}>{b.h}</h2>
          ) : "p" in b ? (
            <p key={i}>{rich(b.p)}</p>
          ) : (
            <ul key={i}>
              {b.ul.map((li, j) => (
                <li key={j}>{rich(li)}</li>
              ))}
            </ul>
          ),
        )}
      </article>

      <Footer />
    </main>
  );
}
