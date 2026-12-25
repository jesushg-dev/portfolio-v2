import "server-only";

import { NextResponse } from "next/server";

import { isRequestAllowed } from "@/lib/rate-limit/is-request-allowed";

const WINDOW_SECONDS = 10 * 60;
const MAX_FILES_PER_WINDOW = 20;

/** Returns a 429 response when the visitor asked for too many CV files. */
export async function limitCvFileRequests(
  headers: Headers,
): Promise<NextResponse | null> {
  const allowed = await isRequestAllowed(headers, {
    scope: "cv-file",
    windowMs: WINDOW_SECONDS * 1000,
    max: MAX_FILES_PER_WINDOW,
  });
  if (allowed) return null;

  return NextResponse.json(
    { error: "Too many requests" },
    { status: 429, headers: { "Retry-After": String(WINDOW_SECONDS) } },
  );
}
