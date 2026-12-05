import { getDictionary } from "@/i18n";
import type { Locale } from "@/i18n/config";
import { CONTACT_EMAIL, SITE_NAME, SITE_URL } from "@/lib/site";

/**
 * Hidden schema.org data for search engines: who Qorloop is, its logo (used in Google results)
 * and what the product does. Nothing here is shown on the page.
 */
export function StructuredData({ locale }: { locale: Locale }) {
  const { meta } = getDictionary(locale);
  const url = locale === "en" ? SITE_URL : `${SITE_URL}/${locale}`;
  const org = `${SITE_URL}/#organization`;
  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": org,
        name: SITE_NAME,
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 },
        email: CONTACT_EMAIL,
        slogan: "Connect. Predict. Act.",
        areaServed: { "@type": "Country", name: "Qatar" },
        address: { "@type": "PostalAddress", addressCountry: "QA" },
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "sales",
          email: CONTACT_EMAIL,
          areaServed: "QA",
          availableLanguage: ["English", "Arabic"],
          url: locale === "en" ? `${SITE_URL}/contact` : `${SITE_URL}/${locale}/contact`,
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: ["en", "ar"],
        publisher: { "@id": org },
      },
      {
        "@type": "SoftwareApplication",
        name: SITE_NAME,
        url,
        description: meta.homeDescription,
        inLanguage: locale,
        applicationCategory: "BusinessApplication",
        applicationSubCategory: "Marketplace order and inventory management",
        operatingSystem: "Web",
        featureList: [
          "Live orders from Talabat, Snoonu and Rafeeq in one portal",
          "Stock and price sync across every marketplace",
          "Orders posted automatically to your ERP",
          "Sales analytics across channels",
        ],
        audience: { "@type": "BusinessAudience", audienceType: "Restaurants, grocery and retail stores" },
        areaServed: { "@type": "Country", name: "Qatar" },
        publisher: { "@id": org },
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output is safe here except "<", escaped so the data can't close the tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\u003c") }}
    />
  );
}
