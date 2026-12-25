import type { Metadata } from "next";
import { type Locale } from "@/i18n/config";
import { getTranslations } from "next-intl/server";
import { api } from "@/trpc/server";
import { buildPublicPageMetadata } from "@/lib/public-site/metadata";

interface SeriesDetailMetadataProps {
  params: Promise<{
    locale: Locale;
    series: string;
  }>;
}

export async function generateMetadata({
  params,
}: SeriesDetailMetadataProps): Promise<Metadata> {
  const { locale, series } = await params;
  const slug = decodeURIComponent(series);
  const [t, seriesMeta] = await Promise.all([
    getTranslations({ locale, namespace: "main.blog" }),
    api.blog.getSeriesBySlug({ slug, locale }),
  ]);

  return buildPublicPageMetadata({
    locale,
    href: { pathname: "/blog/series/[series]", params: { series: slug } },
    title: seriesMeta?.title ?? slug,
    description: seriesMeta?.description ?? t("seriesSubtitle"),
    image: seriesMeta?.coverImage,
  });
}
