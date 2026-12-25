import type { Metadata } from "next";

import { locales, type Locale } from "@/i18n/config";
import { processPageHref } from "@/lib/process-pages/process-page-href";
import { getProcessPreviewImage } from "@/lib/process-pages/process-preview-image";
import { getPublicLocale } from "@/lib/public-site/locale";
import {
  buildNotFoundMetadata,
  buildPublicPageMetadata,
} from "@/lib/public-site/metadata";
import { api } from "@/trpc/server";

interface ProcessPageMetadataProps {
  params: Promise<{
    locale: Locale;
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: ProcessPageMetadataProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const activeLocale = locales.includes(locale)
    ? locale
    : await getPublicLocale();
  const page = await api.processPages.getBySlug({ slug, locale: activeLocale });

  if (!page) return buildNotFoundMetadata(activeLocale);

  return buildPublicPageMetadata({
    locale: activeLocale,
    href: processPageHref(slug),
    title: page.metaTitle || page.heroTitle || page.menuTitle,
    description: page.metaDescription || page.heroDescription,
    image: getProcessPreviewImage(slug),
    article: {},
  });
}
