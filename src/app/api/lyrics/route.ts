import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { buildLyricsServerCacheKey } from "@/lib/lyrics-cache-key";
import { getCachedLrclibLyrics } from "@/lib/cached-lrclib";
import { LrclibUpstreamError } from "@/lib/lrclib";
import { isRequestAllowed } from "@/lib/rate-limit/is-request-allowed";

const MAX_PARAM_LENGTH = 300;
const MAX_DURATION_SECONDS = 24 * 60 * 60;

const LYRICS_CACHE_CONTROL =
  "public, s-maxage=604800, stale-while-revalidate=86400";

export async function GET(req: NextRequest) {
  const artist = req.nextUrl.searchParams.get("artist")?.trim() ?? "";
  const title = req.nextUrl.searchParams.get("title")?.trim() ?? "";
  const album = req.nextUrl.searchParams.get("album")?.trim() ?? "";
  const durationParam = req.nextUrl.searchParams.get("duration");

  if (!artist || !title) {
    return NextResponse.json(
      { error: "Missing required 'artist' and 'title' query params" },
      { status: 400 },
    );
  }

  if ([artist, title, album].some((value) => value.length > MAX_PARAM_LENGTH)) {
    return NextResponse.json({ error: "Query is too long" }, { status: 400 });
  }

  const durationValue = Number(durationParam);
  const durationSeconds =
    durationValue > 0 && durationValue <= MAX_DURATION_SECONDS
      ? durationValue
      : undefined;

  const allowed = await isRequestAllowed(req.headers, {
    scope: "lyrics",
    windowMs: 60_000,
    max: 30,
  });
  if (!allowed) {
    return NextResponse.json(
      { error: "Too many requests" },
      {
        status: 429,
        headers: { "Cache-Control": "no-store", "Retry-After": "60" },
      },
    );
  }

  const cacheKey = buildLyricsServerCacheKey({
    artist,
    title,
    album,
    durationSeconds,
  });

  try {
    const lyrics = await getCachedLrclibLyrics({
      cacheKey,
      artistName: artist,
      trackName: title,
      albumName: album || undefined,
      durationSeconds,
    });

    if (!lyrics) {
      return NextResponse.json(
        { error: "Lyrics not found" },
        {
          status: 404,
          headers: {
            "Cache-Control":
              "public, s-maxage=86400, stale-while-revalidate=3600",
          },
        },
      );
    }

    return NextResponse.json(lyrics, {
      headers: { "Cache-Control": LYRICS_CACHE_CONTROL },
    });
  } catch (err) {
    if (err instanceof LrclibUpstreamError) {
      console.error("[lyrics] LRCLIB upstream:", err.message);
      return NextResponse.json(
        {
          error: err.message,
          retryable: true,
          upstreamStatus: err.status,
        },
        {
          status: err.status === 408 ? 504 : 502,
          headers: { "Cache-Control": "no-store" },
        },
      );
    }

    console.error(err);
    return NextResponse.json(
      { error: "Error fetching lyrics" },
      { status: 500 },
    );
  }
}
