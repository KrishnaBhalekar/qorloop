import { LegalPage } from "@/components/LegalPage";
import { LEGAL } from "@/i18n/legal";
import { localeOf, pageMetadata } from "@/i18n/metadata";

type Props = { params: Promise<{ locale: string }> };

export const generateMetadata = ({ params }: Props) =>
  pageMetadata(params, "/security", (m) => ({ title: m.securityTitle, description: m.securityDescription }));

export default async function Security({ params }: Props) {
  const locale = await localeOf(params);
  return <LegalPage locale={locale} doc={LEGAL.security[locale]} />;
}
