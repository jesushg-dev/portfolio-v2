export const CERTIFICATE_CATEGORIES = [
  { slug: "frontend", type: "FRONTEND", href: "/certificates/frontend" },
  { slug: "backend", type: "BACKEND", href: "/certificates/backend" },
  {
    slug: "cybersecurity",
    type: "CYBERSECURITY",
    href: "/certificates/cybersecurity",
  },
  { slug: "devops", type: "DEVOPS", href: "/certificates/devops" },
  { slug: "softskills", type: "SOFTSKILLS", href: "/certificates/softskills" },
] as const;

export type CertificateCategory = (typeof CERTIFICATE_CATEGORIES)[number];

export function findCertificateCategory(
  slug: string | undefined,
): CertificateCategory | undefined {
  const normalized = slug?.toLowerCase();
  return CERTIFICATE_CATEGORIES.find(
    (category) => category.slug === normalized,
  );
}
