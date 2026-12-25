export { generateMetadata } from "../metadata";

import { notFound } from "next/navigation";

import {
  CV_DESIGNS,
  DEFAULT_CV_DESIGN,
  isValidCvDesign,
} from "@/features/cv/lib/cv-design";
import type { Locale } from "@/i18n/config";
import { resolvePublicTenant } from "@/lib/public-site/tenant";
import CvPageView from "../cv-page-view";

interface CvDesignPageProps {
  params: Promise<{ locale: Locale; design: string }>;
}

export function generateStaticParams() {
  return CV_DESIGNS.filter((design) => design !== DEFAULT_CV_DESIGN).map(
    (design) => ({ design }),
  );
}

/** Served for `/curriculum-vitae?design=…`, see `src/proxy.ts`. */
export default async function CvDesignPage({ params }: CvDesignPageProps) {
  const [{ locale, design }, tenant] = await Promise.all([
    params,
    resolvePublicTenant(),
  ]);
  if (!isValidCvDesign(design)) notFound();

  return <CvPageView locale={locale} tenant={tenant} design={design} />;
}
