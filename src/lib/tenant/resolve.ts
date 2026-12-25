import "server-only";

import { headers } from "next/headers";
import { cache } from "react";

import { db } from "@/server/db";
import type { Locale } from "@/i18n/config";
import { profileToTenant } from "./profile-to-tenant";
import {
  getPrimaryDomain,
  parseTenantSlug,
  requestHostFromHeaders,
} from "@/lib/tenant/parse-host";

export { RESERVED_SUBDOMAINS, parseTenantSlug } from "@/lib/tenant/parse-host";

export interface ResolvedTenant {
  userId: string;
  username: string;
  defaultLocale: Locale;
  isPrimary: boolean;
  isPublished: boolean;
  displayName: string | null;
  logoInitials: string | null;
  logoImageUrl: string | null;
  customDomain: string | null;
}

/**
 * Resolves the tenant for the current request.
 *
 * Host is the source of truth (including `/api/trpc`, which does not run
 * through intl middleware). A tenant subdomain must never fall back to the
 * primary owner — that leaks Spotify, projects, and CV across portfolios.
 *
 * Cached per-request so multiple consumers share a single DB lookup.
 */
export const resolveTenant = cache(async (): Promise<ResolvedTenant | null> => {
  const slug = parseTenantSlug(
    requestHostFromHeaders(await headers()),
    getPrimaryDomain(),
  );

  if (slug) {
    const profile = await db.profile.findUnique({ where: { username: slug } });
    return profile ? profileToTenant(profile) : null;
  }

  const primary = await db.profile.findFirst({
    where: { isPrimary: true },
  });
  if (!primary) return null;
  return profileToTenant(primary);
});
