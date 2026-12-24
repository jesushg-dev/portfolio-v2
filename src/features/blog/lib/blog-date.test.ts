import { formatBlogDate } from "./blog-date";

describe("formatBlogDate", () => {
  const timeZone = process.env.TZ;
  afterEach(() => {
    if (timeZone === undefined) delete process.env.TZ;
    else process.env.TZ = timeZone;
  });

  it.each(["America/Managua", "UTC", "Asia/Tokyo"])(
    "keeps the published day for a visitor in %s",
    (zone) => {
      process.env.TZ = zone;
      expect(formatBlogDate("2024-11-01T00:00:00.000Z", "en")).toBe(
        "Nov 1, 2024",
      );
      expect(formatBlogDate("2024-11-01T00:00:00.000Z", "en", "long")).toBe(
        "November 1, 2024",
      );
    },
  );

  it("returns an empty string without a date", () => {
    expect(formatBlogDate(null, "en")).toBe("");
  });
});
