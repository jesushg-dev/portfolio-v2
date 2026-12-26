const UPLOADTHING_HOST_RE = /(^|\.)(utfs\.io|ufs\.sh|uploadthing\.com)$/;

export function isUploadThingUrl(value: string): boolean {
  if (!URL.canParse(value)) return false;
  const url = new URL(value);
  return url.protocol === "https:" && UPLOADTHING_HOST_RE.test(url.hostname);
}

/**
 * Downloads a stored file. The address comes from the client, so any other
 * host is rejected, as are redirects: the server must not request them.
 */
export async function fetchUploadThingFile(url: string): Promise<Response> {
  if (!isUploadThingUrl(url)) {
    throw new Error("Only files stored in UploadThing can be downloaded");
  }
  return fetch(url, { cache: "no-store", redirect: "error" });
}
