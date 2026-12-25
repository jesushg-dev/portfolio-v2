import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import type { Locale } from "@/i18n/config";
import { findCertificateCategory } from "@/features/certifications/lib/certificate-categories";
import {
  buildNotFoundMetadata,
  buildPublicPageMetadata,
} from "@/lib/public-site/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug?: string[] }>;
}): Promise<Metadata> {
  const { slug, locale } = await params;
  const t = await getTranslations({
    locale: locale as Locale,
    namespace: "certification",
  });
  const category = findCertificateCategory(slug?.[0]);
  if (slug?.length && (slug.length > 1 || !category))
    return buildNotFoundMetadata(locale as Locale);

  if (!category) {
    return buildPublicPageMetadata({
      locale: locale as Locale,
      href: "/certificates",
      title: t("metaTitle"),
      description: t("description"),
    });
  }

  const name = t(`types.${category.slug}.title`);
  return buildPublicPageMetadata({
    locale: locale as Locale,
    href: category.href,
    title: t("categoryMetaTitle", { category: name }),
    description: t("categoryMetaDescription", { category: name }),
  });
}
