import type { Metadata } from "next";
import { type Locale } from "@/i18n/config";
import { getTranslations } from "next-intl/server";
import { buildPublicPageMetadata } from "@/lib/public-site/metadata";
import { api } from "@/trpc/server";

interface TagMetadataProps {
  params: Promise<{
    locale: Locale;
    tag: string;
  }>;
}

export async function generateMetadata({
  params,
}: TagMetadataProps): Promise<Metadata> {
  const { locale, tag } = await params;
  const decoded = decodeURIComponent(tag);
  const [t, { total }] = await Promise.all([
    getTranslations({ locale, namespace: "main.blog" }),
    api.blog.list({ locale, limit: 1, tag: decoded }),
  ]);

  return buildPublicPageMetadata({
    locale,
    href: { pathname: "/blog/tag/[tag]", params: { tag: decoded } },
    title: t("tagMetaTitle", { tag: decoded }),
    description: t("tagMetaDescription", { tag: decoded }),
    // With a single post it only repeats that post.
    index: total > 1,
  });
}
