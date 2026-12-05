import { LegalPage } from "@/components/LegalPage";
import { LEGAL } from "@/i18n/legal";
import { localeOf, pageMetadata } from "@/i18n/metadata";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) =>
  pageMetadata(params, "/terms", (m) => ({ title: m.termsTitle, description: m.termsDescription }));

export default async function Terms({ params }: Props) {
  const locale = await localeOf(params);
  return <LegalPage locale={locale} doc={LEGAL.terms[locale]} />;
}
