/** @jest-environment node */
import { site } from "next/root-params";

import { resolvePublicTenant } from "./tenant";

jest.mock("next/root-params", () => ({ site: jest.fn() }));
jest.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));
// Fails like Next.js would if a cached page asked for the request.
jest.mock("next/server", () => ({
  connection: () => {
    throw new Error("DYNAMIC_SERVER_USAGE");
  },
}));
jest.mock("next/cache", () => ({
  unstable_cache: (load: (...args: unknown[]) => unknown) => load,
}));
const mockFindUnique = jest.fn();
jest.mock("@/server/db", () => ({
  db: {
    profile: {
      findUnique: (...args: unknown[]) => mockFindUnique(...args) as unknown,
    },
  },
}));

const ada = { userId: "user-ada", username: "ada", isPrimary: false };

function mockScope(scope: string) {
  jest.mocked(site as () => Promise<string>).mockResolvedValue(scope);
}

describe("resolvePublicTenant", () => {
  beforeEach(() => {
    mockFindUnique.mockImplementation(
      ({ where }: { where: { username?: string; userId?: string } }) =>
        Promise.resolve(
          where.username === ada.username || where.userId === ada.userId
            ? ada
            : null,
        ),
    );
  });

  it("finds the portfolio of a subdomain", async () => {
    mockScope("tenant-ada");
    await expect(resolvePublicTenant()).resolves.toMatchObject({
      userId: "user-ada",
      username: "ada",
    });
  });

  it("finds nothing for a name that nobody has", async () => {
    mockScope("tenant-nobody");
    await expect(resolvePublicTenant()).resolves.toBeNull();
  });

  it("rejects a scope that the proxy does not create", async () => {
    mockScope("other");
    await expect(resolvePublicTenant()).rejects.toThrow("NOT_FOUND");
  });
});
