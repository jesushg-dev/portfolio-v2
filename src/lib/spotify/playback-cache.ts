import type {
  ErrorResponse,
  NowPlayingResponse,
} from "@/utils/interfaces/spotify";

interface CacheEntry<T> {
  value: Promise<T>;
  storedAt: number;
}

interface PlaybackCacheOptions<T> {
  ttlMs: number;
  load: (userId: string) => Promise<T>;
  /** Adapts a stored value to its age; null asks for a fresh one. */
  age?: (value: T, ageMs: number) => T | null;
}

/**
 * Visitors poll the same owner's player, so one Spotify answer is shared
 * between them for a few seconds instead of asking Spotify per visitor.
 */
export function createPlaybackCache<T>({
  ttlMs,
  load,
  age,
}: PlaybackCacheOptions<T>): (userId: string) => Promise<T> {
  const entries = new Map<string, CacheEntry<T>>();

  const refresh = (userId: string): Promise<T> => {
    const entry: CacheEntry<T> = {
      value: load(userId),
      storedAt: Date.now(),
    };
    entries.set(userId, entry);
    entry.value.catch(() => {
      if (entries.get(userId) === entry) entries.delete(userId);
    });
    return entry.value;
  };

  return async (userId) => {
    const entry = entries.get(userId);
    if (!entry || Date.now() - entry.storedAt >= ttlMs) return refresh(userId);

    const value = await entry.value;
    if (!age) return value;
    return age(value, Date.now() - entry.storedAt) ?? refresh(userId);
  };
}

/** Moves the position forward so shared answers keep the lyrics in sync. */
export function ageNowPlaying(
  value: NowPlayingResponse | ErrorResponse,
  ageMs: number,
): NowPlayingResponse | ErrorResponse | null {
  if ("error" in value || !value.is_playing || value.progress_ms === null) {
    return value;
  }

  const progress = value.progress_ms + ageMs;
  const duration =
    value.item && "duration_ms" in value.item ? value.item.duration_ms : null;
  if (duration !== null && progress >= duration) return null;

  return { ...value, progress_ms: progress };
}
