import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import type { Locale } from "next-intl";

import { createLocalizedFieldResolver } from "@/lib/i18n/localized-display";
import { buildPublicPageMetadata } from "@/lib/public-site/metadata";
import { resolvePublicTenant } from "@/lib/public-site/tenant";
import { isPublicCvVisible } from "@/lib/tenant/public-cv";
import { getPublicCvPageData } from "@/features/cv/lib/get-public-cv-page-data";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const appLocale = locale as Locale;
  const [t, tenant] = await Promise.all([
    getTranslations({ locale: appLocale, namespace: "curriculum" }),
    resolvePublicTenant(),
  ]);

  if (!tenant || !isPublicCvVisible(tenant)) {
    return {
      title: t("unpublished.title"),
      description: t("unpublished.description"),
      robots: { index: false, follow: true },
    };
  }

  const [appLanguages, , header, aboutMe] = await getPublicCvPageData(
    tenant.userId,
  );
  const field = createLocalizedFieldResolver(appLanguages, locale);

  return buildPublicPageMetadata({
    locale: appLocale,
    href: "/curriculum-vitae",
    title: header?.fullName
      ? t("metaTitle", { name: header.fullName })
      : t("title"),
    description: field(aboutMe?.translations, "aboutMe"),
  });
}
