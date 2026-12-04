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

export default function Home() {
  return (
    <Providers>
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
