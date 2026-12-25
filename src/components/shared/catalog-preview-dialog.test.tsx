import { useState } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { CatalogPreviewDialog } from "./catalog-preview-dialog";

const onNext = jest.fn();
const onPrevious = jest.fn();

const Catalog = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)}>
        Preview
      </button>
      {isOpen ? (
        <CatalogPreviewDialog
          title="Certificate"
          index={1}
          total={5}
          labels={{ previous: "Previous", next: "Next", close: "Close" }}
          onPrevious={onPrevious}
          onNext={onNext}
          onClose={() => setIsOpen(false)}
        >
          Details
        </CatalogPreviewDialog>
      ) : null}
    </>
  );
};

describe("CatalogPreviewDialog", () => {
  it("moves the focus in, and back to the opener on Escape", async () => {
    const user = userEvent.setup();
    render(<Catalog />);
    const opener = screen.getByRole("button", { name: "Preview" });
    await user.click(opener);

    const dialog = await screen.findByRole("dialog", { name: "Certificate" });
    expect(dialog).toHaveTextContent("2 / 5");
    await waitFor(() => expect(dialog).toContainElement(focused()));

    await user.keyboard("{Escape}");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it("goes through the list with the arrow keys", async () => {
    const user = userEvent.setup();
    render(<Catalog />);
    await user.click(screen.getByRole("button", { name: "Preview" }));
    const dialog = await screen.findByRole("dialog");
    await waitFor(() => expect(dialog).toContainElement(focused()));

    await user.keyboard("{ArrowRight}{ArrowLeft}");
    expect(onNext).toHaveBeenCalledTimes(1);
    expect(onPrevious).toHaveBeenCalledTimes(1);
  });
});

function focused() {
  return document.activeElement as HTMLElement;
}
