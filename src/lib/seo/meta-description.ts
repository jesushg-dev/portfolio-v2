const MAX_META_DESCRIPTION_LENGTH = 160;

export function trimMetaDescription(
  text: string,
  maxLength = MAX_META_DESCRIPTION_LENGTH,
): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxLength) {
    return trimmed;
  }
  const slice = trimmed.slice(0, maxLength);
  // Prefer whole sentences when they fill most of the available length.
  const sentences = /^[\s\S]*[.!?](?=\s)/.exec(slice)?.[0] ?? "";
  if (sentences.length >= maxLength * 0.6) return sentences;
  const lastSpace = slice.lastIndexOf(" ");
  const truncated = (lastSpace > 0 ? slice.slice(0, lastSpace) : slice).trim();
  return truncated.replace(/[,;:\-\s]+$/, "");
}
