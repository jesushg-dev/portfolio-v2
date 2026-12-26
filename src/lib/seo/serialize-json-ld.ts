/**
 * JSON for an inline `<script type="application/ld+json">`. `<` is escaped so
 * that tenant text such as `</script>` cannot close the tag and run as HTML.
 */
export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
