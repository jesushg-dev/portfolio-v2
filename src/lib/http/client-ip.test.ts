import {
  getClientCountryFromHeaders,
  getClientIpFromHeaders,
  hashClientIp,
} from "./client-ip";

const CLOUDFLARE_IPV4 = "172.70.10.20";
const CLOUDFLARE_IPV6 = "2606:4700::1";

describe("hashClientIp", () => {
  it("returns a 32-character hex string", () => {
    const hash = hashClientIp("127.0.0.1");
    expect(hash).toHaveLength(32);
    expect(hash).toMatch(/^[0-9a-f]+$/);
  });
});

describe("getClientIpFromHeaders", () => {
  it("prefers x-vercel-forwarded-for, then x-forwarded-for, then x-real-ip", () => {
    expect(
      getClientIpFromHeaders(
        new Headers({
          "x-vercel-forwarded-for": "203.0.113.4",
          "x-forwarded-for": "192.168.1.1, 10.0.0.1",
        }),
      ),
    ).toBe("203.0.113.4");

    expect(
      getClientIpFromHeaders(
        new Headers({ "x-forwarded-for": "192.168.1.1, 10.0.0.1" }),
      ),
    ).toBe("192.168.1.1");

    expect(
      getClientIpFromHeaders(new Headers({ "x-real-ip": "10.0.0.2" })),
    ).toBe("10.0.0.2");

    expect(getClientIpFromHeaders(new Headers())).toBe("unknown");
  });

  it.each([CLOUDFLARE_IPV4, CLOUDFLARE_IPV6])(
    "reads the visitor address when Cloudflare (%s) opens the connection",
    (edge) => {
      expect(
        getClientIpFromHeaders(
          new Headers({
            "x-vercel-forwarded-for": edge,
            "cf-connecting-ip": "190.1.2.3",
          }),
        ),
      ).toBe("190.1.2.3");
    },
  );

  it("ignores a forged cf-connecting-ip on a direct connection", () => {
    expect(
      getClientIpFromHeaders(
        new Headers({
          "x-vercel-forwarded-for": "203.0.113.4",
          "cf-connecting-ip": "8.8.8.8",
        }),
      ),
    ).toBe("203.0.113.4");
  });

  it("keeps the edge address when cf-connecting-ip is not an address", () => {
    expect(
      getClientIpFromHeaders(
        new Headers({
          "x-vercel-forwarded-for": CLOUDFLARE_IPV4,
          "cf-connecting-ip": "not-an-ip",
        }),
      ),
    ).toBe(CLOUDFLARE_IPV4);
  });
});

describe("getClientCountryFromHeaders", () => {
  it("uses the Cloudflare country only behind Cloudflare", () => {
    const countries = { "x-vercel-ip-country": "US", "cf-ipcountry": "NI" };

    expect(
      getClientCountryFromHeaders(
        new Headers({
          ...countries,
          "x-vercel-forwarded-for": CLOUDFLARE_IPV4,
        }),
      ),
    ).toBe("NI");
    expect(
      getClientCountryFromHeaders(
        new Headers({ ...countries, "x-vercel-forwarded-for": "203.0.113.4" }),
      ),
    ).toBe("US");
  });
});
