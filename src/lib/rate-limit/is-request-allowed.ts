import "server-only";

import { getClientIpFromHeaders, hashClientIp } from "@/lib/http/client-ip";
import { consumeFixedWindowLimit } from "@/lib/rate-limit/consume-fixed-window";
import { db } from "@/server/db";

/**
 * Per-visitor limit for public endpoints that cost money or upstream calls.
 * Fails open: a storage error must not block legitimate visitors.
 */
export async function isRequestAllowed(
  headers: Headers,
  limit: { scope: string; windowMs: number; max: number },
): Promise<boolean> {
  const ipHash = hashClientIp(getClientIpFromHeaders(headers));
  try {
    return await consumeFixedWindowLimit(db, {
      key: `${limit.scope}:${ipHash}`,
      windowMs: limit.windowMs,
      max: limit.max,
    });
  } catch (error) {
    console.error(`[rate-limit] ${limit.scope}`, error);
    return true;
  }
}
