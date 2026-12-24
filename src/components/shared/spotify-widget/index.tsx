"use client";

import type { FC } from "react";
import { memo } from "react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

import SpotifyWidgetSkeleton from "./spotify-widget-skeleton";
import ExpandableSpotifyPlayer from "./expandable-spotify-player";
import { useSpotifyPlayback } from "./hooks/use-spotify-playback";
import { SPOTIFY_CARD_ROW } from "./utils/card-layout";
import { TRPCReactProvider } from "@/trpc/react";

const SpotifyWidget: FC = () => {
  const t = useTranslations("global.footer");
  const {
    playback,
    error,
    isLoading,
    isFetchError,
    nextTrackLyrics,
    nextTrackPlayback,
    onTrackEndReached,
  } = useSpotifyPlayback();

  if (isLoading) {
    return <SpotifyWidgetSkeleton />;
  }

  if (isFetchError || error || !playback) {
    return (
      <article className="@container w-full rounded-xl bg-[#191414]">
        <p
          className={cn(
            SPOTIFY_CARD_ROW,
            "justify-center text-center text-sm font-medium text-white/60",
          )}
        >
          {t("spotify.errors.noPlaying")}
        </p>
      </article>
    );
  }

  return (
    <ExpandableSpotifyPlayer
      playback={playback}
      nextTrackLyrics={nextTrackLyrics}
      nextTrackPlayback={nextTrackPlayback}
      onTrackEndReached={onTrackEndReached}
    />
  );
};

function SpotifyWidgetWithProvider() {
  return (
    <TRPCReactProvider>
      <SpotifyWidget />
    </TRPCReactProvider>
  );
}

export default memo(SpotifyWidgetWithProvider);
