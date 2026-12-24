"use client";

import type { FC } from "react";
import Image from "next/image";
import { motion } from "motion/react";

import type { SpotifyPlayback } from "../types/types";
import type { SpotifyDragMotionValue } from "../hooks/use-drag-to-close";
import type { ElementRect, ExpandRects, TextRect } from "../utils/expand-rects";
import { SPOTIFY_LAYOUT_SPRING } from "../utils/animation";

interface SpotifyFlightLayerProps {
  playback: SpotifyPlayback;
  from: ExpandRects;
  to: ExpandRects;
  dragY: SpotifyDragMotionValue;
  onLanded: () => void;
}

const LANDED = { x: 0, y: 0, scale: 1 } as const;

function takeOff(from: ElementRect, to: ElementRect, scale: number) {
  return { x: from.left - to.left, y: from.top - to.top, scale };
}

function textPlacement({ top, left, width, fontSize }: TextRect) {
  return { top, left, width, fontSize, lineHeight: 1.25 };
}

/**
 * Carries the artwork and text from the footer card to the phone screen.
 * Every element is laid out once at its destination and only transforms move.
 */
const SpotifyFlightLayer: FC<SpotifyFlightLayerProps> = ({
  playback,
  from,
  to,
  dragY,
  onLanded,
}) => (
  <motion.div
    aria-hidden
    className="pointer-events-none fixed inset-0 z-102"
    style={{ y: dragY }}
  >
    <motion.div
      className="absolute origin-top-left overflow-hidden rounded-xl shadow-2xl will-change-transform"
      style={to.cover}
      initial={takeOff(from.cover, to.cover, from.cover.width / to.cover.width)}
      animate={LANDED}
      transition={SPOTIFY_LAYOUT_SPRING}
      onAnimationComplete={onLanded}
    >
      <Image
        src={playback.imageUrl ?? "/images/spotify.png"}
        alt=""
        width={384}
        height={384}
        draggable={false}
        className="size-full object-cover select-none"
      />
    </motion.div>

    <motion.p
      className="absolute origin-top-left truncate font-bold text-white will-change-transform"
      style={textPlacement(to.title)}
      initial={takeOff(
        from.title,
        to.title,
        from.title.fontSize / to.title.fontSize,
      )}
      animate={LANDED}
      transition={SPOTIFY_LAYOUT_SPRING}
    >
      {playback.title}
    </motion.p>

    <motion.p
      className="absolute origin-top-left truncate font-medium text-white/80 will-change-transform"
      style={textPlacement(to.artist)}
      initial={takeOff(
        from.artist,
        to.artist,
        from.artist.fontSize / to.artist.fontSize,
      )}
      animate={LANDED}
      transition={SPOTIFY_LAYOUT_SPRING}
    >
      {playback.subtitle}
    </motion.p>
  </motion.div>
);

export default SpotifyFlightLayer;
