import type { MetadataRoute } from "next";

import {
  buildLocalizedSitemapEntries,
  INDEXABLE_SITEMAP_PATHS,
  PUBLIC_SITEMAP_CHANGE_FREQUENCY,
  PUBLIC_SITEMAP_PRIORITIES,
} from "@/lib/seo/build-sitemap";
import { db } from "@/server/db";
import { skillSlugFromTitle } from "@/utils/tools/skill-slug";

import "server-only";
import { SITE_URL } from "@/lib/seo/site";

export async function buildPortfolioSitemap(
  profile: { userId: string } | null,
  origin = SITE_URL,
): Promise<MetadataRoute.Sitemap> {
  const staticEntries = INDEXABLE_SITEMAP_PATHS.flatMap((pathname) =>
    buildLocalizedSitemapEntries(pathname, {
      origin,
      priority: PUBLIC_SITEMAP_PRIORITIES[pathname],
      changeFrequency: PUBLIC_SITEMAP_CHANGE_FREQUENCY[pathname],
    }),
  );

  if (!profile) {
    return staticEntries;
  }

  const [projects, skills, processPages, blogPosts, blogSeries] =
    await Promise.all([
      db.project.findMany({
        where: {
          userId: profile.userId,
          caseStudyEnabled: true,
          slug: { not: null },
        },
        select: { slug: true },
        orderBy: [{ order: "asc" }, { createdAt: "desc" }],
      }),
      db.skill.findMany({
        // Skills without any evidence have thin pages, marked as noindex.
        where: {
          userId: profile.userId,
          OR: [
            { ProjectSkill: { some: {} } },
            { CvExperienceSkill: { some: {} } },
            { CertificateSkill: { some: {} } },
          ],
        },
        select: { title: true },
        orderBy: { createdAt: "desc" },
      }),
      db.processPage.findMany({
        where: {
          userId: profile.userId,
          isPublished: true,
        },
        select: { slug: true, updatedAt: true },
        orderBy: [{ order: "asc" }, { createdAt: "asc" }],
      }),
      db.blogPost?.findMany
        ? db.blogPost.findMany({
            where: {
              userId: profile.userId,
              status: "PUBLISHED",
            },
            select: { slug: true, publishedAt: true, updatedAt: true },
            orderBy: { publishedAt: "desc" },
          })
        : Promise.resolve([]),
      db.blogSeries?.findMany
        ? db.blogSeries.findMany({
            where: {
              userId: profile.userId,
            },
            select: { slug: true, updatedAt: true },
            orderBy: { slug: "asc" },
          })
        : Promise.resolve([]),
    ]);

  const projectEntries = projects
    .filter((project): project is typeof project & { slug: string } =>
      Boolean(project.slug?.trim()),
    )
    .flatMap((project) =>
      buildLocalizedSitemapEntries(
        {
          pathname: "/projects/[slug]",
          params: { slug: project.slug },
        },
        {
          origin,
          changeFrequency: "monthly",
          priority: 0.7,
        },
      ),
    );

  const skillEntries = skills.flatMap((skill) =>
    buildLocalizedSitemapEntries(
      {
        pathname: "/skills/[slug]",
        params: { slug: skillSlugFromTitle(skill.title) },
      },
      {
        origin,
        changeFrequency: "monthly",
        priority: 0.6,
      },
    ),
  );

  const processPageEntries = processPages.flatMap((page) =>
    buildLocalizedSitemapEntries(
      {
        pathname: "/process/[slug]",
        params: { slug: page.slug },
      },
      {
        origin,
        lastModified: page.updatedAt,
        changeFrequency: "monthly",
        priority: 0.6,
      },
    ),
  );

  const blogEntries = blogPosts.flatMap((post) =>
    buildLocalizedSitemapEntries(
      {
        pathname: "/blog/[slug]",
        params: { slug: post.slug },
      },
      {
        origin,
        lastModified: post.updatedAt ?? post.publishedAt ?? undefined,
        changeFrequency: "weekly",
        priority: 0.8,
      },
    ),
  );

  const seriesEntries = blogSeries.flatMap((series) =>
    buildLocalizedSitemapEntries(
      {
        pathname: "/blog/series/[series]",
        params: { series: series.slug },
      },
      {
        origin,
        lastModified: series.updatedAt,
        changeFrequency: "weekly",
        priority: 0.7,
      },
    ),
  );

  return [
    ...staticEntries,
    ...projectEntries,
    ...skillEntries,
    ...processPageEntries,
    ...blogEntries,
    ...seriesEntries,
  ];
}
