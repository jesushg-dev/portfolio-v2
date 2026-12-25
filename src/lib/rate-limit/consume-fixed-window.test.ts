import { Prisma } from "@prisma/client";

import { consumeFixedWindowLimit } from "./consume-fixed-window";

const WINDOW_MS = 60_000;

interface Row {
  count: number;
  lastRequest: bigint;
}

/** One in-memory row that answers like the database. */
function createDb(row: { count: number; startedAgo: number } | null) {
  let stored: Row | null = row && {
    count: row.count,
    lastRequest: BigInt(Date.now() - row.startedAgo),
  };
  const runCommandRaw = jest.fn(() => {
    if (!stored) return Promise.resolve({ value: null });
    const now = Date.now();
    const isOpen = stored.lastRequest > BigInt(now - WINDOW_MS);
    stored = isOpen
      ? { ...stored, count: stored.count + 1 }
      : { count: 1, lastRequest: BigInt(now) };
    return Promise.resolve({ value: { count: stored.count } });
  });
  const create = jest.fn(({ data }: { data: Row }) => {
    if (stored) {
      return Promise.reject(
        new Prisma.PrismaClientKnownRequestError("duplicate", {
          code: "P2002",
          clientVersion: "test",
        }),
      );
    }
    stored = data;
    return Promise.resolve(data);
  });
  const deleteMany = jest.fn().mockResolvedValue({ count: 0 });
  return {
    db: {
      rateLimit: { create, deleteMany },
      $runCommandRaw: runCommandRaw,
    } as never,
    deleteMany,
    getRow: () => stored,
  };
}

const consume = (db: never) =>
  consumeFixedWindowLimit(db, { key: "test", windowMs: WINDOW_MS, max: 3 });

describe("consumeFixedWindowLimit", () => {
  it("allows up to the maximum in one window", async () => {
    const { db, deleteMany } = createDb(null);
    const results = [];
    for (let i = 0; i < 4; i++) results.push(await consume(db));

    expect(results).toEqual([true, true, true, false]);
    expect(deleteMany).toHaveBeenCalledTimes(1);
  });

  it("keeps the start of the window while it counts", async () => {
    const { db, getRow } = createDb({ count: 1, startedAgo: 30_000 });
    const start = getRow()?.lastRequest;
    await consume(db);

    expect(getRow()).toEqual({ count: 2, lastRequest: start });
  });

  it("starts again once the window ends", async () => {
    const { db, getRow } = createDb({ count: 3, startedAgo: WINDOW_MS + 1 });

    await expect(consume(db)).resolves.toBe(true);
    expect(getRow()?.count).toBe(1);
  });

  it.each([
    ["for a new visitor", null],
    ["when the window ends", { count: 3, startedAgo: WINDOW_MS + 1 }],
  ])("counts requests at the same time %s", async (_case, row) => {
    const { db, getRow } = createDb(row);
    const results = await Promise.all([consume(db), consume(db), consume(db)]);

    expect(results).toEqual([true, true, true]);
    expect(getRow()?.count).toBe(3);
    await expect(consume(db)).resolves.toBe(false);
  });
});
