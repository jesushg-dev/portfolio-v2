import { Prisma, type PrismaClient } from "@prisma/client";

type RateLimitDb = Pick<PrismaClient, "rateLimit" | "$runCommandRaw">;

const KEY_PREFIX = "app:";
/** Longer than any window in use. */
const STALE_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Adds the request to the row, or starts a new window if the last one ended.
 * Returns the requests in the window, or null when there is no row yet.
 *
 * It has to be one database operation: Prisma's `updateMany` reads the ids
 * first and writes later, so requests at the same time would all get through.
 */
async function countRequest(
  db: RateLimitDb,
  key: string,
  now: number,
  windowMs: number,
): Promise<number | null> {
  const isOpen = { $gt: ["$lastRequest", now - windowMs] };
  const result = await db.$runCommandRaw({
    findAndModify: "RateLimit",
    query: { key },
    update: [
      {
        $set: {
          count: { $cond: [isOpen, { $add: ["$count", 1] }, 1] },
          lastRequest: { $cond: [isOpen, "$lastRequest", now] },
        },
      },
    ],
    fields: { _id: 0, count: 1 },
    new: true,
  });
  const row = result.value as { count: number } | null;
  return row ? row.count : null;
}

/**
 * Shared fixed-window counter stored in Better Auth's RateLimit collection
 * with an `app:` key prefix so it never collides with auth routes.
 * In these rows `lastRequest` is when the window started.
 */
export async function consumeFixedWindowLimit(
  db: RateLimitDb,
  input: { key: string; windowMs: number; max: number },
): Promise<boolean> {
  const key = `${KEY_PREFIX}${input.key}`;
  const now = Date.now();

  const count = await countRequest(db, key, now, input.windowMs);
  if (count !== null) return count <= input.max;

  try {
    await db.rateLimit.create({
      data: { key, count: 1, lastRequest: BigInt(now) },
    });
  } catch (error) {
    // Another request at the same time has just created the row.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const retried = await countRequest(db, key, now, input.windowMs);
      return retried !== null && retried <= input.max;
    }
    throw error;
  }

  // New visitors pay for the cleanup, so that the rows do not pile up.
  await db.rateLimit.deleteMany({
    where: {
      key: { startsWith: KEY_PREFIX },
      lastRequest: { lt: BigInt(now - STALE_AFTER_MS) },
    },
  });
  return true;
}
