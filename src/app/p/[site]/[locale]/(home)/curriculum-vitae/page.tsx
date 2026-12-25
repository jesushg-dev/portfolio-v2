export { generateMetadata } from "./metadata";

import type { Locale } from "@/i18n/config";
import { resolvePublicTenant } from "@/lib/public-site/tenant";
import CvPageView from "./cv-page-view";

interface CvPageProps {
  params: Promise<{ locale: Locale }>;
}

export default async function CvPage({ params }: CvPageProps) {
  const [{ locale }, tenant] = await Promise.all([
    params,
    resolvePublicTenant(),
  ]);

  return <CvPageView locale={locale} tenant={tenant} />;
}
