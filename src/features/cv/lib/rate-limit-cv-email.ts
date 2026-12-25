import "server-only";

import { createHash } from "node:crypto";

import { TRPCError } from "@trpc/server";
import type { PrismaClient } from "@prisma/client";

import { getClientIpFromHeaders, hashClientIp } from "@/lib/http/client-ip";
import { consumeFixedWindowLimit } from "@/lib/rate-limit/consume-fixed-window";

export { getClientIpFromHeaders, hashClientIp };

const HOUR_MS = 60 * 60 * 1000;
const IP_HOURLY_LIMIT = 3;
const RECIPIENT_DAILY_LIMIT = 5;

/**
 * Takes one of the visitor's and one of the recipient's sends before any work
 * starts, so that requests at the same time cannot pass the limit together.
 */
export async function reserveCvEmail(
  db: PrismaClient,
  userId: string,
  ipHash: string,
  recipientEmail: string,
): Promise<void> {
  const recipientHash = createHash("sha256")
    .update(recipientEmail)
    .digest("hex");

  const isIpAllowed = await consumeFixedWindowLimit(db, {
    key: `cv-email-ip:${userId}:${ipHash}`,
    windowMs: HOUR_MS,
    max: IP_HOURLY_LIMIT,
  });
  if (!isIpAllowed) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "CV email rate limit exceeded for this IP",
    });
  }

  const isRecipientAllowed = await consumeFixedWindowLimit(db, {
    key: `cv-email-to:${userId}:${recipientHash}`,
    windowMs: 24 * HOUR_MS,
    max: RECIPIENT_DAILY_LIMIT,
  });
  if (!isRecipientAllowed) {
    throw new TRPCError({
      code: "TOO_MANY_REQUESTS",
      message: "CV email rate limit exceeded for this recipient",
    });
  }
}
