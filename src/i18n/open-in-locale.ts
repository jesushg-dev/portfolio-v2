import type { Locale } from "@/i18n/config";
import { hardNavigate } from "@/lib/hard-navigate";

/**
 * Opens an address in another language with a full page load. A client-side
 * navigation would match the intercepting routes (skills, schedule) and open
 * their popup over the page in the old language. The cookie goes first:
 * English has no prefix, so the proxy would send the visitor back without it.
 */
export function openInLocale(url: string, locale: Locale): void {
  document.cookie = `NEXT_LOCALE=${locale}; path=/; SameSite=Lax`;
  hardNavigate(url);
}
