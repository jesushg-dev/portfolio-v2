import { DEFAULT_OG_IMAGE, SITE_NAME } from "@/lib/seo/site";
import { resolveSocialImage } from "@/lib/seo/social-image";
import { buildPublicPageMetadata } from "./metadata";
import { resolvePublicTenant } from "./tenant";

jest.mock("./tenant", () => ({ resolvePublicTenant: jest.fn() }));

const resolveTenantMock = jest.mocked(resolvePublicTenant);

describe("buildPublicPageMetadata", () => {
  beforeEach(() => resolveTenantMock.mockResolvedValue(null));

  it("names the owner and falls back to the default preview image", async () => {
    const meta = await buildPublicPageMetadata({
      locale: "en",
      href: "/now",
      title: "What I'm doing now",
      description: "Current focus.",
    });

    expect(meta.title).toBe("What I'm doing now | Jesús Hernández");
    expect(meta.openGraph).toMatchObject({
      siteName: SITE_NAME,
      images: [resolveSocialImage(DEFAULT_OG_IMAGE)],
    });
    expect(meta.robots).toBeUndefined();
  });

  it("does not repeat the owner and shortens long descriptions", async () => {
    const meta = await buildPublicPageMetadata({
      locale: "en",
      href: "/now",
      title: "Jesús Hernández | Resume",
      description: "word ".repeat(80),
      index: false,
    });

    expect(meta.title).toBe("Jesús Hernández | Resume");
    expect(meta.description?.length).toBeLessThanOrEqual(160);
    expect(meta.robots).toEqual({ index: false, follow: true });
  });

  it("uses the tenant name on other portfolios", async () => {
    resolveTenantMock.mockResolvedValue({
      userId: "1",
      username: "ada",
      defaultLocale: "en",
      isPrimary: false,
      isPublished: true,
      displayName: "Ada Lovelace",
      logoInitials: null,
      logoImageUrl: null,
      customDomain: null,
    });
    const meta = await buildPublicPageMetadata({
      locale: "en",
      href: "/now",
      title: "Now",
      article: { publishedTime: "2026-01-01", tags: ["math"] },
    });

    expect(meta.title).toBe("Now | Ada Lovelace");
    expect(meta.openGraph).toMatchObject({
      type: "article",
      siteName: "Ada Lovelace",
      tags: ["math"],
    });
  });
});
