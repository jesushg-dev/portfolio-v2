import { renderHook } from "@testing-library/react";

import { useSearchChangedOutside } from "./use-search-changed-outside";

interface Props {
  url: string;
  own: string;
}

function setup(initialProps: Props) {
  const onChange = jest.fn<void, [URLSearchParams]>();
  const view = renderHook(
    ({ url, own }: Props) => useSearchChangedOutside(url, own, onChange),
    { initialProps },
  );
  return { onChange, ...view };
}

const open = (search: string) =>
  window.history.replaceState(null, "", `/projects${search}`);

describe("useSearchChangedOutside", () => {
  it("reports the filters of a link to the same page", () => {
    open("?q=mu");
    const { onChange, rerender } = setup({ url: "q=mu", own: "q=mu" });
    open("");
    rerender({ url: "", own: "q=mu" });

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(String(onChange.mock.calls[0]?.[0])).toBe("");
  });

  it("ignores the values that the filters write", () => {
    open("");
    const { onChange, rerender } = setup({ url: "", own: "" });
    open("?q=mu");
    rerender({ url: "", own: "q=mu" });
    rerender({ url: "q=mu", own: "q=mu" });

    expect(onChange).not.toHaveBeenCalled();
  });

  it("ignores an older value that arrives while the visitor types", () => {
    open("");
    const { onChange, rerender } = setup({ url: "", own: "" });
    open("?q=mus");
    rerender({ url: "q=mu", own: "q=mus" });

    expect(onChange).not.toHaveBeenCalled();
  });
});
