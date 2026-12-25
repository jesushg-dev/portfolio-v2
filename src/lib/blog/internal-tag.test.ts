import { isInternalTag } from "./internal-tag";

describe("isInternalTag", () => {
  it.each(["series:aso", "Series:ASO", "archivo-2020"])("hides %s", (tag) => {
    expect(isInternalTag(tag)).toBe(true);
  });

  it.each(["linux", "archivos", "web-series"])("shows %s", (tag) => {
    expect(isInternalTag(tag)).toBe(false);
  });
});
