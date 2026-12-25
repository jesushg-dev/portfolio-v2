import { TRPCClientError } from "@trpc/client";

/** Tells a limit reached by the visitor from a real failure. */
export function isRateLimitError(error: unknown): boolean {
  if (!(error instanceof TRPCClientError)) return false;
  const data: unknown = error.data;
  return (
    typeof data === "object" &&
    data !== null &&
    "code" in data &&
    data.code === "TOO_MANY_REQUESTS"
  );
}
