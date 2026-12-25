/** Node of the document that the Tiptap editor saves as JSON. */
export interface BlogContentNode {
  type?: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: { type: string; attrs?: Record<string, unknown> }[];
  content?: BlogContentNode[];
}

const SAFE_LINK_RE = /^(?:https?:|mailto:|tel:|\/(?!\/)|#)/i;
const YOUTUBE_ID_RE =
  /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/;

export function parseBlogContent(serialized: string): BlogContentNode[] {
  if (!serialized.trim()) return [];
  try {
    const parsed = JSON.parse(serialized) as BlogContentNode;
    return parsed.content ?? [];
  } catch {
    return [
      {
        type: "paragraph",
        content: [{ type: "text", text: serialized.replace(/<[^>]*>/g, " ") }],
      },
    ];
  }
}

export function getNodeText(node: BlogContentNode): string {
  return node.text ?? (node.content ?? []).map(getNodeText).join("");
}

export function getStringAttr(
  attrs: Record<string, unknown> | undefined,
  key: string,
): string {
  const value = attrs?.[key];
  return typeof value === "string" ? value.trim() : "";
}

/** Address of a link, or null when it uses an unsafe scheme. */
export function getSafeHref(value: string): string | null {
  return SAFE_LINK_RE.test(value) ? value : null;
}

export function getYoutubeEmbedUrl(value: string): string | null {
  const id = YOUTUBE_ID_RE.exec(value)?.[1];
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
}
