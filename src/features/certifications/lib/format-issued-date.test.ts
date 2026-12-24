import { formatIssuedDate } from "./format-issued-date";

describe("formatIssuedDate", () => {
  it("returns empty string for null and undefined", () => {
    expect(formatIssuedDate(null, "en")).toBe("");
    expect(formatIssuedDate(undefined, "en")).toBe("");
  });

  it("formats a valid timestamp", () => {
    const timestamp = new Date("2024-03-15").getTime();
    expect(formatIssuedDate(timestamp, "en")).toMatch(/2024/);
    expect(formatIssuedDate(timestamp, "en")).toMatch(/March/i);
    expect(formatIssuedDate(timestamp, "es")).toMatch(/marzo/i);
  });

  it("does not depend on the visitor's time zone", () => {
    expect(formatIssuedDate(Date.UTC(2024, 0, 1), "en")).toBe("January, 2024");
    expect(formatIssuedDate(Date.UTC(2024, 0, 31, 23), "en")).toBe(
      "January, 2024",
    );
  });
});
