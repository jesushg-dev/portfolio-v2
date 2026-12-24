/** UTC keeps the server and the visitor's browser on the same calendar day. */
export function formatBlogDate(
  isoDate: string | null | undefined,
  locale: string,
  month: "short" | "long" = "short",
): string {
  if (!isoDate) return "";
  try {
    return new Date(isoDate).toLocaleDateString(locale, {
      year: "numeric",
      month,
      day: "numeric",
      timeZone: "UTC",
    });
  } catch {
    return "";
  }
}
