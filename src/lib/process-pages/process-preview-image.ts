const PREVIEW_SLUGS = new Set(["how-i-use-ai", "qa-collaboration"]);

/** Path of the screenshot in /public/previews, when the page has one. */
export function getProcessPreviewImage(slug: string): string | null {
  return PREVIEW_SLUGS.has(slug) ? `/previews/process-${slug}.webp` : null;
}
