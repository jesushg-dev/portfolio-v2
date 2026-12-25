"use client";

import type { FC, KeyboardEvent, ReactNode } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";

import { Dialog, DialogContent } from "@/components/ui/dialog";

const BUTTON_CLASS =
  "text-muted-foreground hover:text-foreground hover:bg-muted/40 focus-visible:ring-ring inline-flex size-11 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-hidden";

interface CatalogPreviewDialogProps {
  title: string;
  /** Position in the filtered list, from 0. */
  index: number;
  total: number;
  labels: { previous: string; next: string; close: string };
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
  children: ReactNode;
}

/** Details of a catalog item, with arrows to go through the list. */
export const CatalogPreviewDialog: FC<CatalogPreviewDialogProps> = ({
  title,
  index,
  total,
  labels,
  onPrevious,
  onNext,
  onClose,
  children,
}) => {
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowLeft") onPrevious();
    if (event.key === "ArrowRight") onNext();
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        aria-label={title}
        showCloseButton={false}
        overlayClassName="bg-black/60 supports-backdrop-filter:backdrop-blur-md"
        className="bg-background border-border/80 text-foreground block max-h-[90vh] w-[calc(100%-2rem)] max-w-4xl overflow-y-auto rounded-3xl border p-6 text-base shadow-2xl ring-0 sm:max-w-4xl sm:p-8"
        onKeyDown={handleKeyDown}
      >
        <div className="border-border/60 flex items-center justify-between border-b pb-4">
          <span className="text-muted-foreground font-mono text-sm">
            {index + 1} / {total}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onPrevious}
              aria-label={labels.previous}
              className={BUTTON_CLASS}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onNext}
              aria-label={labels.next}
              className={BUTTON_CLASS}
            >
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={labels.close}
              className={BUTTON_CLASS}
            >
              <X className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>
        {children}
      </DialogContent>
    </Dialog>
  );
};
