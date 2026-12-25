import {
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from "@testing-library/react";
import { BlogCodeBlock } from "./blog-code-block";

// Mock next-intl
jest.mock("next-intl", () => ({
  useTranslations: () => (key: string) => {
    const messages: Record<string, string> = {
      copyCode: "Copy",
      copiedCode: "Copied!",
      copyCodeAria: "Copy code to clipboard",
    };
    return messages[key] ?? key;
  },
}));

describe("BlogCodeBlock", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("renders code block with language label and copy button", () => {
    const code = "const hello = 'world';";

    render(
      <BlogCodeBlock code={code} language="typescript">
        {code}
      </BlogCodeBlock>,
    );

    expect(screen.getByText("typescript")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Copy code to clipboard" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Copy")).toBeInTheDocument();
  });

  it("falls back to 'code' when language is not specified", () => {
    render(
      <BlogCodeBlock code=".title-monitor-state/" language="">
        .title-monitor-state/
      </BlogCodeBlock>,
    );

    expect(screen.getByText("code")).toBeInTheDocument();
  });

  it("copies code to clipboard when clicking copy button and toggles state", async () => {
    const writeTextMock = jest.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    render(
      <BlogCodeBlock code="pnpm install" language="bash">
        pnpm install
      </BlogCodeBlock>,
    );

    const button = screen.getByRole("button", {
      name: "Copy code to clipboard",
    });
    fireEvent.click(button);

    expect(writeTextMock).toHaveBeenCalledWith("pnpm install");

    await waitFor(() => {
      expect(screen.getByText("Copied!")).toBeInTheDocument();
    });

    // Advance timers by 2 seconds to verify it resets back to "Copy"
    act(() => {
      jest.advanceTimersByTime(2000);
    });

    await waitFor(() => {
      expect(screen.getByText("Copy")).toBeInTheDocument();
    });
  });

  it("handles empty code gracefully without throwing", () => {
    const writeTextMock = jest.fn();
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    render(
      <BlogCodeBlock code="" language="bash">
        {null}
      </BlogCodeBlock>,
    );

    const button = screen.getByRole("button", {
      name: "Copy code to clipboard",
    });
    fireEvent.click(button);

    expect(writeTextMock).not.toHaveBeenCalled();
    expect(screen.getByText("Copy")).toBeInTheDocument();
  });
});
