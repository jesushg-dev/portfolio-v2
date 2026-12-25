import { publishesContent } from "./publishes-content";

describe("publishesContent", () => {
  it.each([
    ["projectsAdmin.update", true],
    ["resumeEngineAdmin.confirmImport", true],
    ["resumeEngineAdmin.tailorResume", false],
    ["jobTrackerAdmin.updateApplication", false],
    ["interviewPrepAdmin.createManualQuestion", false],
  ])("%s → %s", (path, expected) => {
    expect(publishesContent(path)).toBe(expected);
  });
});
