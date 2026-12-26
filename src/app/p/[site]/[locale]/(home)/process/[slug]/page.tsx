import { getSiteOwner } from "@/lib/public-site/site-owner";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { ProcessPageView } from "@/features/process-pages/components/process-page-view";
import { locales, type Locale } from "@/i18n/config";
import { processPageHref } from "@/lib/process-pages/process-page-href";
import { getPublicLocale } from "@/lib/public-site/locale";
import { buildPublicAlternates } from "@/lib/public-site/metadata";
import { getProcessPreviewImage } from "@/lib/process-pages/process-preview-image";
import { SITE_NAME } from "@/lib/seo/site";
import { resolveSocialImage } from "@/lib/seo/social-image";
import { serializeJsonLd } from "@/lib/seo/serialize-json-ld";
import { api } from "@/trpc/server";

export { publicProcessParams as generateStaticParams } from "@/lib/public-site/static-params";
export { generateMetadata } from "./metadata";

interface ProcessPageRouteProps {
  params: Promise<{
    locale: Locale;
    slug: string;
  }>;
}

export default async function ProcessPageRoute({
  params,
}: ProcessPageRouteProps) {
  const { slug, locale } = await params;
  const activeLocale = locales.includes(locale)
    ? locale
    : await getPublicLocale();

  const page = await api.processPages.getBySlug({ slug, locale: activeLocale });

  if (!page) notFound();

  const href = processPageHref(slug);
  const [t, home, alternates] = await Promise.all([
    getTranslations({ locale: activeLocale, namespace: "global.header.menu" }),
    buildPublicAlternates(activeLocale, "/"),
    buildPublicAlternates(activeLocale, href),
  ]);
  const pageUrl = alternates.canonical;
  const pageTitle = page.metaTitle || page.heroTitle || page.menuTitle;
  const pageDescription = page.metaDescription || page.heroDescription || "";
  const previewImage = getProcessPreviewImage(slug);

  const owner = await getSiteOwner();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: pageTitle,
        description: pageDescription,
        inLanguage: activeLocale,
        isPartOf: {
          "@type": "WebSite",
          "@id": `${owner.url}/#website`,
          name: SITE_NAME,
          url: owner.url,
        },
        breadcrumb: {
          "@id": `${pageUrl}#breadcrumb`,
        },
        mainEntity: {
          "@id": `${pageUrl}#article`,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: t("home"),
            item: home.canonical,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: pageTitle,
            item: pageUrl,
          },
        ],
      },
      {
        "@type": "TechArticle",
        "@id": `${pageUrl}#article`,
        headline: pageTitle,
        description: pageDescription,
        inLanguage: activeLocale,
        image: previewImage
          ? [resolveSocialImage(previewImage).url]
          : undefined,
        author: {
          "@type": "Person",
          name: owner.name,
          url: owner.url,
        },
        publisher: {
          "@type": "Person",
          name: owner.name,
          url: owner.url,
        },
        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": `${pageUrl}#webpage`,
        },
        about: page.heroEyebrow || "Engineering Process",
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <ProcessPageView page={page} />
    </>
  );
}
