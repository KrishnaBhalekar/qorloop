import type { Metadata } from "next";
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

/*
 * PREVIEW (for review, not linked anywhere): the home page with
 *  1. a marketplace logo strip under the hero and real logos in the ecosystem section,
 *  2. compact phone layouts (icon boxes two to a row / side by side).
 * Once approved, these move to the home page and this route is deleted.
 */
export const metadata: Metadata = {
  title: "Preview — Qorloop",
  robots: { index: false, follow: false },
};

export default function Preview() {
  return (
    <Providers>
      <main className="relative overflow-x-clip">
        <HeroBackground />
        <AnnouncementBar />
        <Navbar />
        <Hero variant="flow" />
        <MarketplaceStrip />
        <CompactMobile>
          <LiveOrders />
          <StockPrice />
          <Analytics />
          <Erp />
          <Steps />
          <Ecosystem />
          <WhoItsFor />
        </CompactMobile>
        <Cta />
        <Footer />
      </main>
    </Providers>
  );
}
