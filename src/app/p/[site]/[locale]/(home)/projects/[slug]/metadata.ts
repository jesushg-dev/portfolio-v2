import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

import { type Locale } from "@/i18n/config";
import { api } from "@/trpc/server";
import {
  buildNotFoundMetadata,
  buildPublicPageMetadata,
} from "@/lib/public-site/metadata";

interface ProjectMetadataProps {
  params: Promise<{
    locale: Locale;
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: ProjectMetadataProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: "main.portfolio" });
  const project = await api.portfolio.getProjectBySlug({ slug, locale });

  if (!project) return buildNotFoundMetadata(locale);

  return buildPublicPageMetadata({
    locale,
    href: { pathname: "/projects/[slug]", params: { slug } },
    title: project.title?.trim() || t("private.title"),
    description: project.description,
    image: project.image,
  });
}
