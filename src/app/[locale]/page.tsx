import { Providers } from "@/components/Providers";
import { AnnouncementBar, Navbar } from "@/components/Navbar";
import { Hero, HeroBackground } from "@/components/Hero";
import {
  Analytics,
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
        <LiveOrders />
        <StockPrice />
        <Analytics />
        <Erp />
        <Steps />
        <Ecosystem />
        <WhoItsFor />
        <Cta />
        <Footer />
      </main>
    </Providers>
  );
}
