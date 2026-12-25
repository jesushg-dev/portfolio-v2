/** Tags that only organize the admin and are never shown. */
export function isInternalTag(tag: string) {
  return /^(?:series:|archivo-)/i.test(tag);
}
