/** Public CV data keeps the references, never the phone or email of others. */
export function hideReferenceContacts<T extends { contact: string | null }>(
  references: T[],
): T[] {
  return references.map((reference) => ({ ...reference, contact: null }));
}
