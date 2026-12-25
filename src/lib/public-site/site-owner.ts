import { OWNER_NAME, SITE_URL } from "@/lib/seo/site";
import { getTenantPublicUrl } from "@/lib/tenant/public-url";
import type { ResolvedTenant } from "@/lib/tenant/resolve";
import { resolvePublicTenant } from "./tenant";

export function getOwnerName(tenant: ResolvedTenant | null): string {
  if (!tenant || tenant.isPrimary) return OWNER_NAME;
  const displayName = tenant.displayName?.trim() ?? "";
  return displayName.length > 0 ? displayName : tenant.username;
}

export function getPublicOrigin(tenant: ResolvedTenant | null): string {
  return tenant
    ? getTenantPublicUrl({
        username: tenant.username,
        isPrimary: tenant.isPrimary,
        customDomain: null,
      })
    : SITE_URL;
}

/** Person behind the portfolio being visited, for structured data. */
export async function getSiteOwner() {
  const tenant = await resolvePublicTenant();
  return {
    name: getOwnerName(tenant),
    url: getPublicOrigin(tenant),
    isPrimary: tenant?.isPrimary ?? true,
  };
}
