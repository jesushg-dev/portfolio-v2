import { analyticsAdminRouter } from "./analytics-admin.router";
import {
  createRouterCaller,
  createTrpcTestContext,
} from "@/test-utils/trpc-caller";

jest.mock("./queries", () => ({
  getAnalyticsSummary: jest.fn(),
}));

import { getAnalyticsSummary } from "./queries";

const summary = {
  pageviews: 10,
  visits: 4,
  countryCount: 1,
  topPath: "/",
  countries: [],
  paths: [],
  referrers: [{ key: "github.com", pageviews: 3 }],
};

describe("analyticsAdminRouter", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (getAnalyticsSummary as jest.Mock).mockResolvedValue(summary);
  });

  it("rejects unauthenticated callers", async () => {
    const caller = createRouterCaller(
      analyticsAdminRouter,
      createTrpcTestContext({ db: {}, user: null }),
    );
    await expect(caller.getDashboard()).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });

  it("includes referrers for the dashboard", async () => {
    const caller = createRouterCaller(
      analyticsAdminRouter,
      createTrpcTestContext({ db: {} }),
    );
    const result = await caller.getDashboard({ days: 30 });
    expect(result.referrers).toHaveLength(1);
    expect(getAnalyticsSummary).toHaveBeenCalledWith("user-1", {
      days: 30,
      includeReferrers: true,
    });
  });
});
