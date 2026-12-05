import { Providers } from "@/components/Providers";
import { AnnouncementBar, Navbar } from "@/components/Navbar";
import { Hero, HeroBackground } from "@/components/Hero";
import { MarketplaceStrip } from "@/components/Marketplaces";
import {
  Analytics,
  CompactMobile,
  Cta,
  Ecosystem,
  Erp,
  Footer,
  LiveOrders,
  Steps,
  StockPrice,
  WhoItsFor,
} from "@/components/Sections";
import { localeOf, pageMetadata } from "@/i18n/metadata";
import { StructuredData } from "@/components/StructuredData";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) =>
  pageMetadata(params, "/", (m) => ({ title: m.homeTitle, description: m.homeDescription }));

export default async function Home({ params }: Props) {
  const locale = await localeOf(params);
  return (
    <Providers>
      <StructuredData locale={locale} />
      <main className="relative overflow-x-clip">
        <HeroBackground />
        <AnnouncementBar />
        <Navbar />
        <Hero variant="flow" />
        {/* the marketplaces we connect to, big enough to read at a glance */}
        <MarketplaceStrip />
        {/* phones: icon boxes two to a row, smaller step and info cards */}
        <CompactMobile>
          <LiveOrders />
          <StockPrice />
          <Analytics />
          <Erp />
          <Steps />
          <Ecosystem logos />
          <WhoItsFor />
        </CompactMobile>
        <Cta />
        <Footer />
      </main>
    </Providers>
  );
}
