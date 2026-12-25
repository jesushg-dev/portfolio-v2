import CertificatesPage, { generateMetadata } from "./page";

jest.mock("next-intl/server", () => {
  const createMockTranslator = () => {
    const labels: Record<string, string> = {
      metaTitle: "Certificates",
      categoryMetaTitle: "Category certificates",
      description: "Empowering projects",
    };
    const t = (key: string) => labels[key] ?? key;
    t.has = (key: string) => key in labels;
    t.raw = (key: string) => labels[key] ?? key;
    t.rich = (key: string) => labels[key] ?? key;
    t.markup = (key: string) => labels[key] ?? key;
    return t;
  };

  return {
    getTranslations: jest.fn(() => Promise.resolve(createMockTranslator())),
  };
});

jest.mock("@/lib/public-site/tenant", () => ({
  resolvePublicTenant: jest.fn().mockResolvedValue(null),
}));

describe("CertificatesPage", () => {
  it.each([[undefined], [["frontend"]]])("exists for %j", async (slug) => {
    await expect(
      CertificatesPage({ params: Promise.resolve({ slug }) }),
    ).resolves.toBeTruthy();
  });

  it.each([[["unknown"]], [["frontend", "anything"]]])(
    "does not exist for %j",
    async (slug) => {
      await expect(
        CertificatesPage({ params: Promise.resolve({ slug }) }),
      ).rejects.toThrow();
    },
  );

  it("produces translated metadata for canonical certificates index", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ locale: "en" }),
    });

    expect(meta.title).toBe("Certificates | Jesús Hernández");
    expect(meta.description).toBe("Empowering projects");
  });

  it("gives each category its own title and address", async () => {
    const meta = await generateMetadata({
      params: Promise.resolve({ locale: "en", slug: ["frontend"] }),
    });

    expect(meta.title).toBe("Category certificates | Jesús Hernández");
    expect(meta.alternates?.canonical).toMatch(/\/certificates\/frontend$/);
  });
});
