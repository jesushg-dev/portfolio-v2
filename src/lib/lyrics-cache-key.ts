export function buildLyricsServerCacheKey(params: {
  artist: string;
  title: string;
  album: string;
  durationSeconds?: number;
}): string {
  const duration =
    params.durationSeconds != null && params.durationSeconds > 0
      ? String(Math.round(params.durationSeconds))
      : "0";

  return [
    params.artist.toLowerCase(),
    params.title.toLowerCase(),
    params.album.toLowerCase(),
    duration,
  ].join("|");
}
