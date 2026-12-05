import { Providers } from "@/components/Providers";
import { AnnouncementBar, Navbar } from "@/components/Navbar";
import { HeroWaves } from "@/components/HeroWaves";
import { Footer } from "@/components/Sections";
import { getDictionary } from "@/i18n";
import { localeOf, pageMetadata } from "@/i18n/metadata";

type Props = { params: Promise<{ locale: string }> };

// Placeholder until the About content is written: kept out of search results and the sitemap.
export async function generateMetadata({ params }: Props) {
  const meta = await pageMetadata(params, "/about", (m) => ({ title: m.aboutTitle, description: m.aboutDescription }));
  return { ...meta, robots: { index: false, follow: true } };
}

export default async function About({ params }: Props) {
  const t = getDictionary(await localeOf(params));
  return (
    <Providers>
      <main className="relative overflow-x-clip">
        <div className="relative">
          {/* same teal wave backdrop as the contact page */}
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-b-[28px] bg-teal">
            <div className="animate-drift absolute inset-0">
              <HeroWaves className="absolute inset-0 size-full" />
            </div>
          </div>

          <AnnouncementBar />
          <Navbar onHome={false} />

          <section className="relative mx-auto max-w-[1340px] px-4 pt-16 pb-24 text-center lg:pt-24 lg:pb-32">
            <h1 className="font-heading text-[40px] leading-[1.15] font-extrabold tracking-[-0.64px] text-white sm:text-[52px] lg:text-[64px]">
              {t.about.title}
            </h1>
          </section>
        </div>

        <Footer />
      </main>
    </Providers>
  );
}
