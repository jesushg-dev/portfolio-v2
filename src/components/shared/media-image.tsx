import Image, { type ImageProps } from "next/image";

import { classifyMediaSrc } from "@/utils/tools/image";

/** Hosts in `images.remotePatterns` whose files are worth resizing. */
const OPTIMIZED_HOSTS = new Set([
  "res.cloudinary.com",
  "udemy-certificate.s3.amazonaws.com",
]);

type MediaImageProps = Omit<ImageProps, "loader" | "priority">;

/**
 * next/image wrapper for stored media (local path or absolute URL).
 * Known hosts use responsive optimization; other tenant CDNs stay direct.
 */
export function MediaImage({
  src,
  unoptimized,
  alt = "",
  style,
  ...props
}: MediaImageProps) {
  const mergedStyle = style;

  if (typeof src !== "string") {
    return (
      <Image
        src={src}
        alt={alt}
        unoptimized={unoptimized}
        style={mergedStyle}
        {...props}
      />
    );
  }

  const remote = classifyMediaSrc(src) === "remote-url";
  const directRemote = remote && !OPTIMIZED_HOSTS.has(new URL(src).hostname);

  return (
    <Image
      alt={alt}
      {...props}
      src={src}
      unoptimized={unoptimized ?? directRemote}
      style={mergedStyle}
    />
  );
}
