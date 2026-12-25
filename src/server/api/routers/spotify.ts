import { z } from "zod";

import {
  ageNowPlaying,
  createPlaybackCache,
} from "@/lib/spotify/playback-cache";
import {
  getNowPlaying,
  getQueue,
  getRecentlyPlayed,
} from "@/utils/services/spotify";

import { createTRPCRouter, tenantProcedure } from "@/server/api/trpc";

const PLAYBACK_TTL_MS = 5_000;
const RECENTLY_PLAYED_TTL_MS = 30_000;

const readNowPlaying = createPlaybackCache({
  ttlMs: PLAYBACK_TTL_MS,
  load: getNowPlaying,
  age: ageNowPlaying,
});
const readQueue = createPlaybackCache({
  ttlMs: PLAYBACK_TTL_MS,
  load: getQueue,
});
const readRecentlyPlayed = createPlaybackCache({
  ttlMs: RECENTLY_PLAYED_TTL_MS,
  load: getRecentlyPlayed,
});

export const spotifyRouter = createTRPCRouter({
  getNowPlaying: tenantProcedure
    .input(z.undefined())
    .query(({ ctx }) => readNowPlaying(ctx.tenant.userId)),
  getQueue: tenantProcedure
    .input(z.undefined())
    .query(({ ctx }) => readQueue(ctx.tenant.userId)),
  getRecentlyPlayed: tenantProcedure
    .input(z.undefined())
    .query(({ ctx }) => readRecentlyPlayed(ctx.tenant.userId)),
});
