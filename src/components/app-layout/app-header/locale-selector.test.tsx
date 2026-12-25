import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import LocaleSelector from "./locale-selector";

const mockGetPathname = jest.fn<string, [unknown]>(() => "/es/proyectos/x");
const mockOpenInLocale = jest.fn();

jest.mock("@/i18n/routing", () => ({
  getPathname: (target: unknown) => mockGetPathname(target),
  usePathname: () => "/projects/[slug]",
}));

jest.mock("@/i18n/open-in-locale", () => ({
  openInLocale: (url: string, locale: string): void => {
    mockOpenInLocale(url, locale);
  },
}));

jest.mock("next/navigation", () => ({
  useParams: () => ({ slug: "walmart-centroamerica", locale: "en" }),
}));

jest.mock("next-intl", () => ({
  useLocale: () => "en",
  useTranslations: () => (key: string) => {
    const translations: Record<string, string> = {
      "menu.language": "Language",
      "menu.locale-options.en": "English",
      "menu.locale-options.es": "Spanish",
      "menu.locale-options.nl": "Dutch",
    };
    return translations[key] ?? key;
  },
}));

describe("LocaleSelector", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    window.history.replaceState(null, "", "/?tech=React");
  });

  it("renders trigger with current locale", () => {
    render(<LocaleSelector />);
    const trigger = screen.getByTestId("locale-selector");
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveTextContent("English");
  });

  it("loads the same page, with its filters, in the chosen language", async () => {
    const user = userEvent.setup();
    render(<LocaleSelector />);

    const trigger = screen.getByTestId("locale-selector");
    await user.click(trigger);

    const spanishOption = await screen.findByRole("option", {
      name: /Español/i,
    });
    await user.click(spanishOption);

    expect(mockGetPathname).toHaveBeenCalledWith({
      href: {
        pathname: "/projects/[slug]",
        params: { slug: "walmart-centroamerica", locale: "en" },
        query: { tech: "React" },
      },
      locale: "es",
    });
    expect(mockOpenInLocale).toHaveBeenCalledWith("/es/proyectos/x", "es");
  });

  it("leaves no empty query in the address", async () => {
    window.history.replaceState(null, "", "/");
    const user = userEvent.setup();
    render(<LocaleSelector />);

    await user.click(screen.getByTestId("locale-selector"));
    await user.click(await screen.findByRole("option", { name: /Español/i }));

    expect(mockGetPathname).toHaveBeenCalledWith({
      href: {
        pathname: "/projects/[slug]",
        params: { slug: "walmart-centroamerica", locale: "en" },
      },
      locale: "es",
    });
  });

  it("names the highlighted option while the arrows move", async () => {
    const user = userEvent.setup();
    render(<LocaleSelector />);
    const trigger = screen.getByTestId("locale-selector");

    await user.click(trigger);
    const first = trigger.getAttribute("aria-activedescendant");
    await user.keyboard("{ArrowDown}");
    const second = trigger.getAttribute("aria-activedescendant");

    const ids = screen.getAllByRole("option").map((option) => option.id);
    expect(ids).toContain(first);
    expect(ids).toContain(second);
    expect(second).not.toBe(first);
  });
});
