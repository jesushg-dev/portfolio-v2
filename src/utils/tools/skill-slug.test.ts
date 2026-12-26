import { skillSlugFromTitle } from "@/utils/tools/skill-slug";

describe("skillSlugFromTitle", () => {
  it("slugifies common skill titles", () => {
    expect(skillSlugFromTitle("Next.js")).toBe("next-js");
    expect(skillSlugFromTitle("Node.js")).toBe("node-js");
    expect(skillSlugFromTitle("C#")).toBe("c");
    expect(skillSlugFromTitle("  React  Native  ")).toBe("react-native");
  });

  it("falls back when title has no alphanumeric characters", () => {
    expect(skillSlugFromTitle("!!!")).toBe("skill");
  });
});
