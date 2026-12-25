import type { ReactNode } from "react";

import PublicMessages from "@/components/providers/public-messages";
import { Toaster } from "@/components/ui/sonner";
import { CertificatesCatalogClient } from "@/features/certifications/components/certificates-catalog-client";
import type { Locale } from "@/i18n/config";
import { api } from "@/trpc/server";
import { LIMIT_PER_PAGE_BIG } from "@/utils/constants";

/** The catalog stays mounted here while the pages below set the category. */
export default async function CertificatesLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const { certificates } = await api.portfolio.getCertificates({
    limit: LIMIT_PER_PAGE_BIG,
    locale: locale as Locale,
  });

  return (
    <PublicMessages scope="certificates">
      {/* The page goes first: Next.js scrolls to it when the category changes. */}
      {children}
      <CertificatesCatalogClient certificates={certificates} />
      <Toaster />
    </PublicMessages>
  );
}
