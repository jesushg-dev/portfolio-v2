import type { FC, ReactNode } from "react";
import Image from "next/image";

import { BlogCodeBlock } from "@/features/blog/components/blog-code-block";
import {
  getNodeText,
  getSafeHref,
  getStringAttr,
  getYoutubeEmbedUrl,
  parseBlogContent,
  type BlogContentNode,
} from "@/features/blog/lib/blog-content-node";
import { createHeadingIdFactory } from "@/features/blog/lib/blog-headings";
import {
  highlightCode,
  type HighlightNode,
} from "@/features/blog/lib/highlight-code";
import { getPublicImageSize } from "@/lib/images/public-image-size";

import "@/features/blog/styles/blog-prose.css";

const HEADING_TAGS = {
  1: "h1",
  2: "h2",
  3: "h3",
  4: "h4",
  5: "h5",
  6: "h6",
} as const;
const MAX_LINKED_HEADING_LEVEL = 3;

interface BlogContentProps {
  content: string;
}

/** Renders a saved article on the server, so its text is in the HTML. */
export const BlogContent: FC<BlogContentProps> = ({ content }) => {
  const nodes = parseBlogContent(content);
  const createId = createHeadingIdFactory();
  const headingIds = nodes.map((node) =>
    node.type === "heading" && getHeadingLevel(node) <= MAX_LINKED_HEADING_LEVEL
      ? createId(getNodeText(node).trim())
      : undefined,
  );

  return (
    <div className="blog-prose">
      {nodes.map((node, index) => (
        <BlogNode key={index} node={node} id={headingIds[index]} />
      ))}
    </div>
  );
};

function getHeadingLevel(node: BlogContentNode): keyof typeof HEADING_TAGS {
  const level = node.attrs?.level;
  return typeof level === "number" && level in HEADING_TAGS
    ? (level as keyof typeof HEADING_TAGS)
    : 2;
}

interface BlogNodeProps {
  node: BlogContentNode;
  /** Anchor of the headings listed in the table of contents. */
  id?: string;
}

const BlogNode: FC<BlogNodeProps> = ({ node, id }) => {
  switch (node.type) {
    case "text":
      return <BlogText node={node} />;
    case "paragraph":
      return (
        <p>
          <BlogNodes nodes={node.content} />
        </p>
      );
    case "heading": {
      const Heading = HEADING_TAGS[getHeadingLevel(node)];
      return (
        <Heading id={id}>
          <BlogNodes nodes={node.content} />
        </Heading>
      );
    }
    case "blockquote":
      return (
        <blockquote>
          <BlogNodes nodes={node.content} />
        </blockquote>
      );
    case "bulletList":
      return (
        <ul>
          <BlogNodes nodes={node.content} />
        </ul>
      );
    case "orderedList":
      return (
        <ol start={Number(node.attrs?.start ?? 1)}>
          <BlogNodes nodes={node.content} />
        </ol>
      );
    case "listItem":
      return (
        <li>
          <BlogNodes nodes={node.content} />
        </li>
      );
    case "codeBlock":
      return <BlogCode node={node} />;
    case "image":
      return <BlogImage node={node} />;
    case "youtube":
      return <BlogVideo node={node} />;
    case "hardBreak":
      return <br />;
    case "horizontalRule":
      return <hr />;
    default:
      return <BlogNodes nodes={node.content} />;
  }
};

const BlogNodes: FC<{ nodes?: BlogContentNode[] }> = ({ nodes = [] }) =>
  nodes.map((node, index) => <BlogNode key={index} node={node} />);

const BlogText: FC<{ node: BlogContentNode }> = ({ node }) =>
  (node.marks ?? []).reduce<ReactNode>((children, mark) => {
    switch (mark.type) {
      case "bold":
        return <strong>{children}</strong>;
      case "italic":
        return <em>{children}</em>;
      case "strike":
        return <s>{children}</s>;
      case "underline":
        return <u>{children}</u>;
      case "code":
        return <code>{children}</code>;
      case "link": {
        const href = getSafeHref(getStringAttr(mark.attrs, "href"));
        if (!href) return children;
        return /^https?:/i.test(href) ? (
          <a href={href} target="_blank" rel="noopener noreferrer">
            {children}
          </a>
        ) : (
          <a href={href}>{children}</a>
        );
      }
      default:
        return children;
    }
  }, node.text);

const BlogCode: FC<{ node: BlogContentNode }> = ({ node }) => {
  const code = getNodeText(node);
  const language = getStringAttr(node.attrs, "language");
  const tokens = highlightCode(code, language);

  return (
    <BlogCodeBlock code={code} language={language}>
      {tokens ? <CodeTokens tokens={tokens} /> : code}
    </BlogCodeBlock>
  );
};

const CodeTokens: FC<{ tokens: HighlightNode[] }> = ({ tokens }) =>
  tokens.map((token, index) => {
    if (token.type === "text") return token.value;
    if (token.type !== "element") return null;
    const { className } = token.properties;
    return (
      <span
        key={index}
        className={Array.isArray(className) ? className.join(" ") : undefined}
      >
        <CodeTokens tokens={token.children} />
      </span>
    );
  });

const BlogImage: FC<{ node: BlogContentNode }> = ({ node }) => {
  const src = getStringAttr(node.attrs, "src");
  if (!src) return null;
  const alt = getStringAttr(node.attrs, "alt");
  const size = getPublicImageSize(src);

  if (!size) {
    // The editor accepts images from any address, whose size is unknown.
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} loading="lazy" decoding="async" />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={size.width}
      height={size.height}
      sizes="(min-width: 48rem) 42rem, 100vw"
    />
  );
};

const BlogVideo: FC<{ node: BlogContentNode }> = ({ node }) => {
  const src = getYoutubeEmbedUrl(getStringAttr(node.attrs, "src"));
  if (!src) return null;
  return <iframe src={src} title="YouTube" loading="lazy" allowFullScreen />;
};
