import { common, createLowlight } from "lowlight";

const lowlight = createLowlight(common);

export type HighlightNode = ReturnType<
  typeof lowlight.highlight
>["children"][number];

/** Colored tokens of a code block, or null when its language is unknown. */
export function highlightCode(
  code: string,
  language: string,
): HighlightNode[] | null {
  if (!lowlight.registered(language)) return null;
  return lowlight.highlight(language, code).children;
}
