import sizes from "./public-image-sizes.json";

export interface ImageSize {
  width: number;
  height: number;
}

const publicImageSizes: Partial<Record<string, number[]>> = sizes;

/** Size of an image in /public, or null for remote and unknown ones. */
export function getPublicImageSize(src: string): ImageSize | null {
  const [width, height] = publicImageSizes[src] ?? [];
  return width && height ? { width, height } : null;
}
