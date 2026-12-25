import { render, screen } from "@testing-library/react";

import { extractHeadings } from "@/features/blog/lib/blog-headings";
import { BlogContent } from "./blog-content";

jest.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

jest.mock("@/features/blog/lib/highlight-code", () => ({
  highlightCode: (code: string, language: string) =>
    language === "bash"
      ? [
          {
            type: "element",
            tagName: "span",
            properties: { className: ["hljs-built_in"] },
            children: [{ type: "text", value: code }],
          },
        ]
      : null,
}));

const text = (value: string, marks?: unknown[]) => ({
  type: "text",
  text: value,
  marks,
});
const doc = (...content: unknown[]) => JSON.stringify({ type: "doc", content });

describe("BlogContent", () => {
  it("gives headings the same anchors as the table of contents", () => {
    const heading = (value: string) => ({
      type: "heading",
      attrs: { level: 2 },
      content: [text(value)],
    });
    const content = doc(heading("Setup"), heading("Setup"));
    render(<BlogContent content={content} />);

    expect(
      screen.getAllByRole("heading", { level: 2 }).map(({ id }) => id),
    ).toEqual(extractHeadings(content).map(({ id }) => id));
  });

  it("renders marks, lists and safe links only", () => {
    render(
      <BlogContent
        content={doc({
          type: "bulletList",
          content: [
            {
              type: "listItem",
              content: [
                {
                  type: "paragraph",
                  content: [
                    text("bold", [{ type: "bold" }]),
                    text("docs", [
                      { type: "link", attrs: { href: "https://example.com" } },
                    ]),
                    text("trap", [
                      { type: "link", attrs: { href: "javascript:alert(1)" } },
                    ]),
                  ],
                },
              ],
            },
          ],
        })}
      />,
    );

    expect(screen.getByRole("listitem")).toHaveTextContent("bolddocstrap");
    expect(screen.getByText("bold").tagName).toBe("STRONG");
    expect(screen.getAllByRole("link")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "docs" })).toHaveAttribute(
      "rel",
      "noopener noreferrer",
    );
  });

  it("colors known languages and keeps the rest as plain code", () => {
    const code = (language: string, value: string) => ({
      type: "codeBlock",
      attrs: { language },
      content: [text(value)],
    });
    render(<BlogContent content={doc(code("bash", "ls"), code("x", "raw"))} />);

    expect(screen.getByText("ls")).toHaveClass("hljs-built_in");
    expect(screen.getByText("raw").tagName).toBe("CODE");
  });

  it("renders images from any address", () => {
    render(
      <BlogContent
        content={doc(
          {
            type: "image",
            attrs: { src: "/images/blog/aso/image37.png", alt: "Desktop" },
          },
          {
            type: "image",
            attrs: { src: "https://cdn.example/a.png", alt: "Remote" },
          },
        )}
      />,
    );

    expect(screen.getByAltText("Desktop")).toBeInTheDocument();
    expect(screen.getByAltText("Remote")).toHaveAttribute("loading", "lazy");
  });
});
