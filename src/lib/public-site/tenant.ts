import "server-only";

import { cache } from "react";
import { unstable_cache } from "next/cache";
import { site } from "next/root-params";
import { notFound } from "next/navigation";
import { db } from "@/server/db";
import { profileToTenant } from "@/lib/tenant/profile-to-tenant";
import { PRIMARY_PORTFOLIO_TAG, publicPortfolioTag } from "./cache-tags";
import { REVALIDATE_TIME } from "@/utils/constants";

const TENANT_NAME_REVALIDATE_SECONDS = 3600;

const getPrimaryUserId = unstable_cache(
  async () => {
    const profile = await db.profile.findFirst({
      where: { isPrimary: true },
      select: { userId: true },
    });
    return profile?.userId ?? null;
  },
  ["public-primary-user"],
  { tags: [PRIMARY_PORTFOLIO_TAG], revalidate: REVALIDATE_TIME },
);

export async function getPrimaryPublicTenant() {
  const cachedUserId = await getPrimaryUserId();
  const userId =
    cachedUserId ??
    (
      await db.profile.findFirst({
        where: { isPrimary: true },
        select: { userId: true },
      })
    )?.userId ??
    null;

  if (!userId) return null;

  return getPublicTenantByUserId(userId);
}

/** The cache tags make every page that uses the tenant refresh with it. */
async function getPublicTenantByUserId(userId: string) {
  const cachedProfile = await unstable_cache(
    () => db.profile.findUnique({ where: { userId } }),
    ["public-portfolio-profile", userId],
    { tags: [publicPortfolioTag(userId)], revalidate: REVALIDATE_TIME },
  )();

  const profile =
    cachedProfile ?? (await db.profile.findUnique({ where: { userId } }));

  return profile ? profileToTenant(profile) : null;
}

/** Whose portfolio a subdomain shows. Short lived: names can be claimed. */
const getTenantUserId = unstable_cache(
  async (username: string) => {
    const profile = await db.profile.findUnique({
      where: { username },
      select: { userId: true },
    });
    return profile?.userId ?? null;
  },
  ["public-tenant-user"],
  { revalidate: TENANT_NAME_REVALIDATE_SECONDS },
);

export const resolvePublicTenant = cache(async () => {
  const scope = await site();
  if (scope === "primary") return getPrimaryPublicTenant();
  if (!scope?.startsWith("tenant-")) notFound();
  const userId = await getTenantUserId(scope.slice("tenant-".length));
  return userId ? getPublicTenantByUserId(userId) : null;
});
