import type { NowPlayingResponse } from "@/utils/interfaces/spotify";
import { ageNowPlaying, createPlaybackCache } from "./playback-cache";

const playing = {
  is_playing: true,
  progress_ms: 10_000,
  item: { duration_ms: 20_000 },
} as unknown as NowPlayingResponse;

describe("createPlaybackCache", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("shares one load between visitors until it expires", async () => {
    const load = jest.fn().mockResolvedValue("track");
    const read = createPlaybackCache<string>({ ttlMs: 5_000, load });

    await Promise.all([read("owner"), read("owner")]);
    expect(load).toHaveBeenCalledTimes(1);

    await read("other");
    expect(load).toHaveBeenCalledTimes(2);

    jest.advanceTimersByTime(5_000);
    await read("owner");
    expect(load).toHaveBeenCalledTimes(3);
  });

  it("does not keep a failed load", async () => {
    const load = jest
      .fn()
      .mockRejectedValueOnce(new Error("down"))
      .mockResolvedValue("track");
    const read = createPlaybackCache<string>({ ttlMs: 5_000, load });

    await expect(read("owner")).rejects.toThrow("down");
    await expect(read("owner")).resolves.toBe("track");
  });

  it("loads again when the track ended while it was stored", async () => {
    const load = jest.fn().mockResolvedValue(playing);
    const read = createPlaybackCache({
      ttlMs: 60_000,
      load,
      age: ageNowPlaying,
    });

    await read("owner");
    jest.advanceTimersByTime(4_000);
    await expect(read("owner")).resolves.toMatchObject({
      progress_ms: 14_000,
    });
    expect(load).toHaveBeenCalledTimes(1);

    jest.advanceTimersByTime(6_000);
    await read("owner");
    expect(load).toHaveBeenCalledTimes(2);
  });
});

describe("ageNowPlaying", () => {
  it("leaves paused tracks and errors as they are", () => {
    const paused = { ...playing, is_playing: false };
    const idle = { error: { status: 204, message: "No content" } };

    expect(ageNowPlaying(paused, 5_000)).toBe(paused);
    expect(ageNowPlaying(idle, 5_000)).toBe(idle);
  });
});
