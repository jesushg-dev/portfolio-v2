import {
  getNodeText,
  getSafeHref,
  getYoutubeEmbedUrl,
  parseBlogContent,
} from "./blog-content-node";

describe("blog content", () => {
  it("keeps the text of content that is not JSON", () => {
    const [node] = parseBlogContent("<p>Hello</p>");
    expect(getNodeText(node).trim()).toBe("Hello");
    expect(parseBlogContent("")).toEqual([]);
  });

  it.each([
    ["https://example.com", "https://example.com"],
    ["/blog", "/blog"],
    ["#section", "#section"],
    ["//evil.example", null],
    ["javascript:alert(1)", null],
  ])("resolves the link %s", (value, expected) => {
    expect(getSafeHref(value)).toBe(expected);
  });

  it.each([
    "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    "https://www.youtube.com/watch?t=3&v=dQw4w9WgXcQ",
    "https://youtu.be/dQw4w9WgXcQ",
    "https://www.youtube.com/embed/dQw4w9WgXcQ",
  ])("embeds %s", (value) => {
    expect(getYoutubeEmbedUrl(value)).toBe(
      "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
    );
  });

  it("does not embed other sites", () => {
    expect(getYoutubeEmbedUrl("https://example.com/video")).toBeNull();
  });
});
