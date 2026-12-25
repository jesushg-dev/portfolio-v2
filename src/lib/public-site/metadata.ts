import { getTranslations } from "next-intl/server";
import type { Metadata } from "next";
import { defaultLocale, locales, type Locale } from "@/i18n/config";
import { getPathname } from "@/i18n/routing";
import {
  DEFAULT_OG_IMAGE,
  OWNER_NAME,
  SITE_NAME,
  buildSocialMetadata,
} from "@/lib/seo/site";
import {
  createTranslatedMetadata,
  type TranslatedMetadataConfig,
} from "@/lib/seo/create-translated-metadata";
import { trimMetaDescription } from "@/lib/seo/meta-description";
import { getOwnerName, getPublicOrigin } from "./site-owner";
import { resolvePublicTenant } from "./tenant";

export type PublicHref = Parameters<typeof getPathname>[0]["href"];

export async function buildPublicAlternates(locale: Locale, href: PublicHref) {
  const tenant = await resolvePublicTenant();
  const origin = getPublicOrigin(tenant);
  const url = (language: Locale) =>
    new URL(getPathname({ locale: language, href }), origin).href;
  const languages: Record<string, string> = {};
  for (const language of locales) {
    languages[language] = url(language);
  }
  languages["x-default"] = url(defaultLocale);
  return {
    canonical: url(locale),
    languages,
  };
}

const MAX_TITLE_LENGTH = 70;

interface PublicPageMetadataInput {
  locale: Locale;
  href: PublicHref;
  title: string;
  description?: string | null;
  image?: string | null;
  article?: {
    publishedTime?: string | null;
    modifiedTime?: string | null;
    tags?: string[];
  };
  index?: boolean;
}

/** Adds who the site belongs to, unless search results would cut the title. */
function withOwnerName(title: string, ownerName: string): string {
  const fullTitle = `${title} | ${ownerName}`;
  return title.includes(ownerName) || fullTitle.length > MAX_TITLE_LENGTH
    ? title
    : fullTitle;
}

/** Title, description, alternates and link previews of a public page. */
export async function buildPublicPageMetadata({
  locale,
  href,
  title,
  description,
  image,
  article,
  index = true,
}: PublicPageMetadataInput): Promise<Metadata> {
  const [tenant, alternates] = await Promise.all([
    resolvePublicTenant(),
    buildPublicAlternates(locale, href),
  ]);
  const ownerName = getOwnerName(tenant);
  const imageUrl = image?.trim() ?? "";
  const summary = trimMetaDescription(description ?? "") || undefined;
  const social = buildSocialMetadata({
    title,
    description: summary,
    url: alternates.canonical,
    imageUrl: imageUrl.length > 0 ? imageUrl : DEFAULT_OG_IMAGE,
    siteName: ownerName === OWNER_NAME ? SITE_NAME : ownerName,
  });

  return {
    title: withOwnerName(title, ownerName),
    description: summary,
    alternates,
    ...social,
    ...(article
      ? {
          openGraph: {
            ...social.openGraph,
            type: "article",
            publishedTime: article.publishedTime ?? undefined,
            modifiedTime: article.modifiedTime ?? undefined,
            authors: [ownerName],
            tags: article.tags,
          },
        }
      : {}),
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

export async function createPublicTranslatedMetadata(
  params: Promise<{ locale: string }>,
  config: TranslatedMetadataConfig & { href: PublicHref },
): Promise<Metadata> {
  const { href, ...translated } = config;
  const [{ locale }, { title, description }] = await Promise.all([
    params,
    createTranslatedMetadata(params, translated),
  ]);

  return buildPublicPageMetadata({
    locale: locale as Locale,
    href,
    title: typeof title === "string" ? title : SITE_NAME,
    description,
  });
}

/** Title of a page that does not exist. */
export async function buildNotFoundMetadata(locale: Locale): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: "global.notFound" });
  return { title: t("title") };
}
