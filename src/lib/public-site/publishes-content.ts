/** Routers whose data never appears on the public site. */
const PRIVATE_ROUTERS = new Set([
  "analyticsAdmin",
  "interviewPrepAdmin",
  "jobTrackerAdmin",
  "resumeEngineAdmin",
]);

/** Private-router mutations that do write public content. */
const PUBLISHING_EXCEPTIONS = new Set(["resumeEngineAdmin.confirmImport"]);

/** Whether a tRPC mutation can change what visitors see. */
export function publishesContent(path: string): boolean {
  if (PUBLISHING_EXCEPTIONS.has(path)) return true;
  return !PRIVATE_ROUTERS.has(path.split(".")[0] ?? "");
}
