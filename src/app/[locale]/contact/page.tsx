import { Providers } from "@/components/Providers";
import { AnnouncementBar, Navbar } from "@/components/Navbar";
import { HeroWaves } from "@/components/HeroWaves";
import { ContactDetails, ContactHeading } from "@/components/ContactIntro";
import { ContactForm } from "@/components/ContactForm";
import { Footer } from "@/components/Sections";
import { pageMetadata } from "@/i18n/metadata";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) =>
  pageMetadata(params, "/contact", (m) => ({ title: m.contactTitle, description: m.contactDescription }));

export default function Contact() {
  return (
    <Providers>
      <main className="relative overflow-x-clip">
        <div className="relative">
          {/* same teal wave backdrop as the home hero, with a rounded bottom edge */}
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden rounded-b-[28px] bg-teal">
            <div className="animate-drift absolute inset-0">
              <HeroWaves className="absolute inset-0 size-full" />
            </div>
          </div>

          <AnnouncementBar />
          <Navbar onHome={false} />

          {/* phones: heading, form, details. Desktop: heading and details on the left, form on the right */}
          <section className="relative mx-auto grid max-w-[1340px] gap-10 px-4 pt-12 pb-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,640px)] lg:grid-rows-[auto_1fr] lg:gap-x-16 lg:pt-16 lg:pb-24">
            <ContactHeading className="lg:col-start-1 lg:row-start-1" />
            <ContactForm className="lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start" />
            <ContactDetails className="lg:col-start-1 lg:row-start-2" />
          </section>
        </div>

        <Footer />
      </main>
    </Providers>
  );
}
