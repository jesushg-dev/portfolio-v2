import { notFound } from "next/navigation";

import {
  CERTIFICATE_CATEGORIES,
  findCertificateCategory,
} from "@/features/certifications/lib/certificate-categories";

export { generateMetadata } from "./metadata";

export function generateStaticParams() {
  return [
    { slug: [] },
    ...CERTIFICATE_CATEGORIES.map(({ slug }) => ({ slug: [slug] })),
  ];
}

interface CertificatesPageProps {
  params: Promise<{ slug?: string[] }>;
}

/**
 * Decides which categories exist; the layout shows the catalog. The empty
 * block marks the top of the page, where a link to a category must scroll.
 */
export default async function CertificatesPage({
  params,
}: CertificatesPageProps) {
  const { slug = [] } = await params;
  if (slug.length > 1 || (slug[0] && !findCertificateCategory(slug[0])))
    notFound();

  return <div />;
}
