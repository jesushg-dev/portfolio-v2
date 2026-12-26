import { getSiteOwner } from "@/lib/public-site/site-owner";
import { getPublicLocale } from "@/lib/public-site/locale";
import { notFound } from "next/navigation";

export { generateMetadata } from "./metadata";
export { publicProjectParams as generateStaticParams } from "@/lib/public-site/static-params";

import ProjectCaseStudyView from "@/features/home/components/projects/project-case-study-view";
import { locales, type Locale } from "@/i18n/config";
import { api } from "@/trpc/server";
import { getTranslations } from "next-intl/server";
import { buildPublicAlternates } from "@/lib/public-site/metadata";
import { serializeJsonLd } from "@/lib/seo/serialize-json-ld";
import { resolveSocialImage } from "@/lib/seo/social-image";

interface ProjectCaseStudyPageProps {
  params: Promise<{ locale: Locale; slug: string }>;
}

export default async function ProjectCaseStudyPage({
  params,
}: ProjectCaseStudyPageProps) {
  const { slug, locale } = await params;
  const activeLocale = locales.includes(locale)
    ? locale
    : await getPublicLocale();

  const [project, nextProject] = await Promise.all([
    api.portfolio.getProjectBySlug({
      slug,
      locale: activeLocale,
    }),
    api.portfolio.getNextCaseStudyProject({
      slug,
      locale: activeLocale,
    }),
  ]);

  if (!project) notFound();

  const [t, home, projects, current] = await Promise.all([
    getTranslations({ locale: activeLocale, namespace: "global.header.menu" }),
    buildPublicAlternates(activeLocale, "/"),
    buildPublicAlternates(activeLocale, "/projects"),
    buildPublicAlternates(activeLocale, {
      pathname: "/projects/[slug]",
      params: { slug },
    }),
  ]);
  const projectUrl = current.canonical;
  const owner = await getSiteOwner();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${projectUrl}#project`,
        name: project.title,
        description: project.description,
        inLanguage: activeLocale,
        url: projectUrl,
        image: project.image
          ? [resolveSocialImage(project.image).url]
          : undefined,
        author: {
          "@type": "Person",
          name: owner.name,
          url: owner.url,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${projectUrl}#breadcrumb`,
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
            name: t("portfolio"),
            item: projects.canonical,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: project.title,
            item: projectUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <ProjectCaseStudyView project={project} nextProject={nextProject} />
    </>
  );
}
