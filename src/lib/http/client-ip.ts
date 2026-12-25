import { createHash } from "node:crypto";
import { BlockList, isIP } from "node:net";

/** Published at https://www.cloudflare.com/ips/ */
const CLOUDFLARE_IPV4_RANGES = [
  ["173.245.48.0", 20],
  ["103.21.244.0", 22],
  ["103.22.200.0", 22],
  ["103.31.4.0", 22],
  ["141.101.64.0", 18],
  ["108.162.192.0", 18],
  ["190.93.240.0", 20],
  ["188.114.96.0", 20],
  ["197.234.240.0", 22],
  ["198.41.128.0", 17],
  ["162.158.0.0", 15],
  ["104.16.0.0", 13],
  ["104.24.0.0", 14],
  ["172.64.0.0", 13],
  ["131.0.72.0", 22],
] as const;

const CLOUDFLARE_IPV6_RANGES = [
  ["2400:cb00::", 32],
  ["2606:4700::", 32],
  ["2803:f800::", 32],
  ["2405:b500::", 32],
  ["2405:8100::", 32],
  ["2a06:98c0::", 29],
  ["2c0f:f248::", 32],
] as const;

const cloudflareNetworks = new BlockList();
for (const [network, prefix] of CLOUDFLARE_IPV4_RANGES) {
  cloudflareNetworks.addSubnet(network, prefix, "ipv4");
}
for (const [network, prefix] of CLOUDFLARE_IPV6_RANGES) {
  cloudflareNetworks.addSubnet(network, prefix, "ipv6");
}

export function hashClientIp(ip: string): string {
  return createHash("sha256").update(ip).digest("hex").slice(0, 32);
}

function isCloudflareIp(ip: string): boolean {
  const family = isIP(ip);
  if (family === 0) return false;
  return cloudflareNetworks.check(ip, family === 6 ? "ipv6" : "ipv4");
}

/** Address that opened the connection to the host: a proxy or the visitor. */
function getConnectingIp(headers: Headers): string {
  const candidates = [
    headers.get("x-vercel-forwarded-for"),
    headers.get("x-forwarded-for"),
    headers.get("x-real-ip"),
  ];

  for (const candidate of candidates) {
    const first = candidate?.split(",")[0]?.trim();
    if (first) return first;
  }

  return "unknown";
}

/**
 * `cf-*` headers are only trusted when the connection really comes from
 * Cloudflare. Anyone who reaches the host directly could forge them.
 */
export function getClientIpFromHeaders(headers: Headers): string {
  const connectingIp = getConnectingIp(headers);
  if (!isCloudflareIp(connectingIp)) return connectingIp;

  const visitorIp = headers.get("cf-connecting-ip")?.trim() ?? "";
  return isIP(visitorIp) === 0 ? connectingIp : visitorIp;
}

/** Behind Cloudflare the Vercel country is the one of Cloudflare's edge. */
export function getClientCountryFromHeaders(headers: Headers): string | null {
  return isCloudflareIp(getConnectingIp(headers))
    ? headers.get("cf-ipcountry")
    : headers.get("x-vercel-ip-country");
}
