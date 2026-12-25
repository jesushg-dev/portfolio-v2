import type { Metadata } from "next";
import { type Locale } from "@/i18n/config";
import { api } from "@/trpc/server";
import {
  buildNotFoundMetadata,
  buildPublicPageMetadata,
} from "@/lib/public-site/metadata";

interface BlogPostMetadataProps {
  params: Promise<{
    locale: Locale;
    slug: string;
  }>;
}

export async function generateMetadata({
  params,
}: BlogPostMetadataProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await api.blog.getBySlug({ slug, locale });

  if (!post) return buildNotFoundMetadata(locale);

  return buildPublicPageMetadata({
    locale,
    href: { pathname: "/blog/[slug]", params: { slug } },
    title: post.title,
    description: post.excerpt,
    image: post.coverImage,
    article: {
      publishedTime: post.publishedAt,
      modifiedTime: post.updatedAt,
      tags: post.tags,
    },
  });
}
