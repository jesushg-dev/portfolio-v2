import { render } from "@testing-library/react";
import { useInView } from "motion/react";
import { ExpertiseVisual } from "./expertise-visual";
import { serviceVisualTypes } from "@/features/services/lib/service-visual";

const mockUseInView = jest.mocked(useInView);

beforeEach(() => mockUseInView.mockReturnValue(true));

it.each(serviceVisualTypes)(
  "renders the %s diagram as safe SVG with translated database labels",
  (visualType) => {
    const label = "<img src=x onerror=alert(1)>";
    const { container } = render(
      <ExpertiseVisual visualType={visualType} nodes={[{ label }]} />,
    );
    expect(
      container.querySelector(`svg[data-visual-type="${visualType}"]`),
    ).toBeInTheDocument();
    expect(
      container.querySelectorAll("rect, path, circle").length,
    ).toBeGreaterThan(5);
    expect(container.querySelector("text")?.textContent).toBe(label);
    expect(container.querySelector("img, script, foreignObject")).toBeNull();
  },
);

it("keeps the animated diagram out of the page until it is close", () => {
  mockUseInView.mockReturnValue(false);
  const visual = (
    <ExpertiseVisual visualType="network" nodes={[{ label: "API" }]} />
  );
  const { container, rerender } = render(visual);
  expect(container.querySelector("svg")).toBeEmptyDOMElement();

  mockUseInView.mockReturnValue(true);
  rerender(<ExpertiseVisual visualType="network" nodes={[{ label: "API" }]} />);
  expect(container.querySelector("svg")).not.toBeEmptyDOMElement();
});
