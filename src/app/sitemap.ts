import { unstable_cache } from "next/cache";
import { buildPortfolioSitemap } from "@/lib/seo/portfolio-sitemap";
import {
  PRIMARY_PORTFOLIO_TAG,
  publicPortfolioTag,
} from "@/lib/public-site/cache-tags";
import { db } from "@/server/db";
import { REVALIDATE_TIME } from "@/utils/constants";

export const revalidate = 604800;

export default async function sitemap() {
  const profile = await db.profile.findFirst({
    where: { isPrimary: true },
    select: { userId: true, updatedAt: true },
  });
  if (!profile) return buildPortfolioSitemap(null);
  return unstable_cache(
    () => buildPortfolioSitemap(profile),
    [
      "primary-sitemap-indexable",
      profile.userId,
      profile.updatedAt.toISOString(),
    ],
    {
      tags: [PRIMARY_PORTFOLIO_TAG, publicPortfolioTag(profile.userId)],
      revalidate: REVALIDATE_TIME,
    },
  )();
}
