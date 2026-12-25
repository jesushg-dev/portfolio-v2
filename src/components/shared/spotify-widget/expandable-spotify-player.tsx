"use client";

import type { FC, MouseEvent } from "react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  memo,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { Pause, Play, Volume2 } from "lucide-react";

import { useOutsideClick } from "@/hooks/use-outside-click";
import { useBodyOverlayLock } from "@/hooks/use-body-overlay-lock";
import { cn } from "@/lib/utils";

import type { SpotifyPlayback } from "./types/types";
import type { TrackLyricsRequest } from "./types/track-lyrics-types";
import ProgressTimer from "./components/progress-timer";
import Player from "./components/player";
import PlayingIndicator from "./components/playing-indicator";
import AnimatedGradient from "./components/animated-gradient";
import { IOSDeviceMockup } from "@/components/shared/ios-device";
import { SpotifyDeviceScreens } from "../ios-device/apps/spotify/spotify-device-screens";
import { useAlbumPalette } from "./hooks/use-album-color";
import {
  captureExpandRects,
  getExpandedTargets,
  type ExpandRects,
} from "./utils/expand-rects";
import { useDragToClose } from "./hooks/use-drag-to-close";
import {
  SpotifyPlaybackProvider,
  useSpotifyPlaybackState,
  useSpotifyProgressMs,
} from "./context/spotify-playback-context";
import {
  SPOTIFY_BACKDROP_TRANSITION,
  SPOTIFY_PANEL_SPRING,
} from "./utils/animation";
import {
  persistNowPlayingHintDismissal,
  ActionHint,
} from "@/components/shared/action-hint";
import RecentlyPlayedNotice from "./components/recently-played-notice";
import SpotifyFlightLayer from "./components/spotify-flight-layer";
import SpotifyScrollingText from "./components/spotify-scrolling-text";
import { SPOTIFY_CARD_COVER, SPOTIFY_CARD_ROW } from "./utils/card-layout";

interface ExpandableSpotifyPlayerProps {
  playback: SpotifyPlayback;
  nextTrackLyrics?: TrackLyricsRequest | null;
  nextTrackPlayback?: SpotifyPlayback | null;
  onTrackEndReached?: () => void;
}

const ExpandableSpotifyPlayer: FC<ExpandableSpotifyPlayerProps> = ({
  playback,
  nextTrackLyrics = null,
  nextTrackPlayback = null,
  onTrackEndReached,
}) => (
  <SpotifyPlaybackProvider
    playback={playback}
    nextTrackLyrics={nextTrackLyrics}
    nextTrackPlayback={nextTrackPlayback}
    onTrackEndReached={onTrackEndReached}
  >
    <ExpandableSpotifyPlayerContent />
  </SpotifyPlaybackProvider>
);

interface FooterProgressTimerProps {
  isHidden: boolean;
  durationMs: number;
  accentColor: string;
}

const FooterProgressTimer: FC<FooterProgressTimerProps> = ({
  isHidden,
  durationMs,
  accentColor,
}) => {
  const liveProgressMs = useSpotifyProgressMs();

  return (
    <ProgressTimer
      isHidden={isHidden}
      progressMs={liveProgressMs}
      durationMs={durationMs}
      accentColor={accentColor}
    />
  );
};

const ExpandableSpotifyPlayerContent: FC = () => {
  const { playback } = useSpotifyPlaybackState();
  const t = useTranslations("global.footer");
  const locale = useLocale();
  const [isExpanded, setIsExpanded] = useState(false);
  const reduceMotion = useReducedMotion();
  const isMounted = useSyncExternalStore(
    () => () => undefined,
    () => true,
    () => false,
  );
  const [expandRects, setExpandRects] = useState<ExpandRects | null>(null);
  const [flyTargets, setFlyTargets] = useState<ReturnType<
    typeof getExpandedTargets
  > | null>(null);
  const [flyComplete, setFlyComplete] = useState(false);
  const [localVolume, setLocalVolume] = useState(50);
  const [isLocalPlaying, setIsLocalPlaying] = useState(false);
  const [showVolume, setShowVolume] = useState(false);

  const coverRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLAnchorElement>(null);
  const artistRef = useRef<HTMLAnchorElement>(null);
  const screenRef = useRef<HTMLDivElement>(null);
  const expandedRef = useRef<HTMLDivElement>(null);

  const { vibrant: accentColor } = useAlbumPalette(playback.imageUrl);
  const hasPreview = Boolean(playback.previewUrl);
  const isRecentlyPlayed = playback.source === "recently_played";

  const closeExpandedState = useCallback(() => {
    setIsExpanded(false);
    setFlyComplete(false);
    setFlyTargets(null);
    setExpandRects(null);
  }, []);

  const completeFlight = useCallback(() => setFlyComplete(true), []);

  const { y, resetDrag, dragProps } = useDragToClose(
    closeExpandedState,
    isExpanded,
  );

  const closeExpanded = useCallback(() => {
    resetDrag();
    closeExpandedState();
  }, [resetDrag, closeExpandedState]);

  const closeFromOutside = useCallback(() => {
    if (isExpanded && expandedRef.current) closeExpanded();
  }, [closeExpanded, isExpanded]);
  useOutsideClick(expandedRef, closeFromOutside);
  useBodyOverlayLock(isExpanded);

  useEffect(() => {
    if (!isExpanded || !expandRects || !screenRef.current) return;

    const frame = requestAnimationFrame(() => {
      if (!screenRef.current) return;
      const targets = getExpandedTargets(screenRef.current);
      setFlyTargets(targets);
      if (!targets) setFlyComplete(true);
    });

    return () => cancelAnimationFrame(frame);
  }, [expandRects, isExpanded]);

  useEffect(() => {
    if (!isExpanded) return;
    const panel = expandedRef.current;
    if (!panel) return;
    const restoreFocus = document.activeElement;
    panel.focus({ preventScroll: true });
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === "Escape") closeExpanded();
      if (event.key !== "Tab") return;
      const stops = Array.from(
        panel.querySelectorAll<HTMLElement>(
          "a[href], button, input, select, textarea, [tabindex]",
        ),
      ).filter(
        (element) =>
          element.tabIndex >= 0 &&
          !element.matches(":disabled") &&
          !element.closest("[inert]") &&
          element.getClientRects().length > 0,
      );
      const first = stops[0];
      const last = stops.at(-1);
      const active = document.activeElement;
      if (
        !first ||
        !panel.contains(active) ||
        (event.shiftKey
          ? active === first || active === panel
          : active === last)
      ) {
        event.preventDefault();
        (event.shiftKey ? (last ?? panel) : (first ?? panel)).focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (restoreFocus instanceof HTMLElement)
        restoreFocus.focus({ preventScroll: true });
    };
  }, [closeExpanded, isExpanded]);

  const togglePlayPause = (event: MouseEvent) => {
    event.stopPropagation();
    setIsLocalPlaying((prev) => !prev);
  };

  const openExpanded = () => {
    resetDrag();
    setFlyComplete(false);
    persistNowPlayingHintDismissal();
    const rects = reduceMotion
      ? null
      : captureExpandRects({
          cover: coverRef.current,
          title: titleRef.current,
          artist: artistRef.current,
        });
    setExpandRects(rects);
    setIsExpanded(true);
    if (!rects) {
      setFlyComplete(true);
    }
  };

  const showFlyingLayer =
    isExpanded && expandRects && flyTargets && !flyComplete;

  return (
    <>
      <article
        aria-hidden={isExpanded}
        className="@container relative w-full overflow-hidden rounded-xl text-white"
        style={{ pointerEvents: isExpanded ? "none" : "auto" }}
      >
        <AnimatedGradient accentColor={accentColor} />

        <div
          className={cn(
            SPOTIFY_CARD_ROW,
            "relative max-w-full min-w-0 overflow-hidden",
          )}
        >
          <button
            type="button"
            onClick={openExpanded}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openExpanded();
              }
            }}
            aria-label={t("spotify.fullscreen.expand")}
            className="absolute inset-0 z-0 cursor-pointer rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-white/30"
          />

          <ActionHint
            hidden={isExpanded}
            placement="top-start"
            label={t("spotify.hints.tapArtwork")}
            dismissLabel={t("spotify.hints.dismiss")}
            className="pointer-events-none z-10 shrink-0"
            bubbleClassName="max-w-[min(15rem,calc(100vw-3rem))]"
          >
            <div
              ref={coverRef}
              className="relative shrink-0"
              style={{ opacity: isExpanded ? 0 : 1 }}
            >
              <Image
                src={playback.imageUrl ?? "/images/spotify.png"}
                alt={playback.imageAlt}
                width={96}
                height={96}
                className={cn(SPOTIFY_CARD_COVER, "object-cover shadow-lg")}
              />
              <PlayingIndicator
                color={accentColor}
                isPlaying={playback.isPlaying}
              />
            </div>
          </ActionHint>

          <div className="relative z-10 flex min-w-0 flex-1 flex-col">
            {isRecentlyPlayed && (
              <RecentlyPlayedNotice
                playedAt={playback.playedAt}
                locale={locale}
                compact
              />
            )}

            <a
              ref={titleRef}
              href={playback.contentUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={playback.title}
              onClick={(event) => event.stopPropagation()}
              className="relative z-10 mt-0.5 block min-h-6 w-full max-w-full overflow-hidden py-0.5 text-sm leading-tight font-bold text-white hover:underline @2xs:text-base"
              style={{ opacity: isExpanded ? 0 : 1, color: "#ffffff" }}
            >
              <SpotifyScrollingText>{playback.title}</SpotifyScrollingText>
            </a>

            <a
              ref={artistRef}
              href={playback.subtitleUrl}
              target="_blank"
              rel="noopener noreferrer"
              title={playback.subtitle}
              onClick={(event) => event.stopPropagation()}
              className="relative z-10 mt-0.5 block min-h-6 w-full max-w-full overflow-hidden py-0.5 text-xs text-white/85 hover:text-white hover:underline @2xs:text-sm"
              style={{
                opacity: isExpanded ? 0 : 1,
                color: "rgba(255, 255, 255, 0.85)",
              }}
            >
              <SpotifyScrollingText>{playback.subtitle}</SpotifyScrollingText>
            </a>

            {playback.source === "now_playing" && (
              <div
                className="relative z-10 mt-1 max-w-full"
                onClick={(event) => event.stopPropagation()}
              >
                <Player
                  isHidden={!isLocalPlaying || !hasPreview}
                  audioSrc={playback.previewUrl}
                  isLocalPlaying={isLocalPlaying}
                  onChange={setIsLocalPlaying}
                  volume={localVolume}
                  accentColor={accentColor}
                />
                <FooterProgressTimer
                  isHidden={isLocalPlaying && hasPreview}
                  durationMs={playback.durationMs}
                  accentColor={accentColor}
                />
              </div>
            )}
          </div>

          {hasPreview && (
            <div className="relative z-10 shrink-0">
              <button
                type="button"
                onClick={togglePlayPause}
                onMouseEnter={() => setShowVolume(true)}
                onMouseLeave={() => setShowVolume(false)}
                className="flex size-9 items-center justify-center rounded-full bg-white text-black transition-transform hover:scale-105 active:scale-95"
                aria-label={
                  isLocalPlaying
                    ? t("spotify.buttons.pause")
                    : t("spotify.buttons.play")
                }
              >
                {isLocalPlaying ? (
                  <Pause size={18} />
                ) : (
                  <Play size={18} className="ml-0.5 fill-current" />
                )}
              </button>

              {showVolume && isLocalPlaying && (
                <div
                  className="absolute right-0 bottom-full mb-2 flex w-28 items-center gap-1.5 rounded-full bg-[#282828] px-2.5 py-1.5 shadow-xl"
                  onClick={(event) => event.stopPropagation()}
                >
                  <Volume2 size={14} className="shrink-0 text-white/70" />
                  <input
                    type="range"
                    value={localVolume}
                    title={t("spotify.buttons.volume")}
                    onChange={(e) => setLocalVolume(Number(e.target.value))}
                    className="h-1 w-full cursor-pointer appearance-none rounded-full bg-white/20 accent-white"
                    min={0}
                    max={100}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </article>

      {isMounted &&
        createPortal(
          <AnimatePresence>
            {isExpanded && (
              <div className="fixed inset-0 z-100 flex items-center justify-center p-4 perspective-[68rem]">
                <motion.button
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={SPOTIFY_BACKDROP_TRANSITION}
                  aria-label={t("spotify.fullscreen.close")}
                  className="absolute inset-0 bg-black/75"
                  onClick={closeExpanded}
                />

                {showFlyingLayer && (
                  <SpotifyFlightLayer
                    playback={playback}
                    from={expandRects}
                    to={flyTargets}
                    dragY={y}
                    onLanded={completeFlight}
                  />
                )}

                <motion.div
                  ref={expandedRef}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Spotify"
                  tabIndex={-1}
                  initial={{
                    opacity: 0,
                    scale: reduceMotion ? 1 : 0.9,
                    rotateY: reduceMotion ? 0 : -28,
                  }}
                  animate={{
                    opacity: 1,
                    scale: 1,
                    rotateY: 0,
                  }}
                  exit={{
                    opacity: 0,
                    scale: reduceMotion ? 1 : 0.94,
                    rotateY: reduceMotion ? 0 : -22,
                  }}
                  transition={SPOTIFY_PANEL_SPRING}
                  className="relative z-101 will-change-transform outline-none transform-3d"
                >
                  <IOSDeviceMockup
                    depth
                    screenRef={screenRef}
                    className="aspect-(--ios-device-ratio) h-[min(var(--ios-device-height),calc(100dvh-2rem))] w-auto"
                  >
                    <SpotifyDeviceScreens
                      accentColor={accentColor}
                      locale={locale}
                      flyComplete={flyComplete}
                      dragY={y}
                      dragProps={dragProps}
                      onClose={closeExpanded}
                    />
                  </IOSDeviceMockup>
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </>
  );
};

export default memo(ExpandableSpotifyPlayer);
