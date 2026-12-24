export function formatIssuedDate(
  issuedDate: number | null | undefined,
  locale: string,
): string {
  if (!issuedDate) return "";
  const date = new Date(issuedDate);
  const month = date.toLocaleString(locale, {
    month: "long",
    timeZone: "UTC",
  });
  const year = date.getUTCFullYear();
  return `${month}, ${year}`;
}
