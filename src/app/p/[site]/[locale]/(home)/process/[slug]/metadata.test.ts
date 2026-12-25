import { generateMetadata } from "./metadata";
import { api } from "@/trpc/server";
import { SITE_URL } from "@/lib/seo/site";

jest.mock("@/trpc/server", () => ({
  api: {
    processPages: {
      getBySlug: jest.fn(),
    },
  },
}));

jest.mock("@/i18n/routing", () => ({
  getPathname: ({ href }: { href: { params: { slug: string } } }) =>
    `/process/${href.params.slug}`,
}));

jest.mock("@/lib/public-site/tenant", () => ({
  resolvePublicTenant: jest.fn().mockResolvedValue(null),
}));

jest.mock("@/lib/public-site/locale", () => ({
  getPublicLocale: jest.fn().mockResolvedValue("en"),
}));

describe("process/[slug] generateMetadata", () => {
  it("says so when the process page is not found", async () => {
    (api.processPages.getBySlug as jest.Mock).mockResolvedValue(null);

    const meta = await generateMetadata({
      params: Promise.resolve({ locale: "en", slug: "unknown-page" }),
    });

    expect(meta).toEqual({ title: expect.any(String) as string });
  });

  it("generates rich metadata with OpenGraph and alternates for how-i-use-ai", async () => {
    (api.processPages.getBySlug as jest.Mock).mockResolvedValue({
      slug: "how-i-use-ai",
      metaTitle: "How I Use AI · Process",
      metaDescription: "AI workflow in engineering",
      heroTitle: "How I Use AI",
      heroDescription: "AI engineering process description",
      menuTitle: "How I Use AI",
    });

    const meta = await generateMetadata({
      params: Promise.resolve({ locale: "en", slug: "how-i-use-ai" }),
    });

    expect(meta.title).toBe("How I Use AI · Process | Jesús Hernández");
    expect(meta.description).toBe("AI workflow in engineering");
    expect(meta.alternates?.canonical).toBe(`${SITE_URL}/process/how-i-use-ai`);
    const og = meta.openGraph;
    const ogType = og && "type" in og ? og.type : undefined;
    expect(ogType).toBe("article");
    expect(meta.openGraph?.images).toEqual([
      {
        url: `${SITE_URL}/previews/process-how-i-use-ai.webp`,
        width: expect.any(Number) as number,
        height: expect.any(Number) as number,
        alt: "How I Use AI · Process",
      },
    ]);
  });
});
