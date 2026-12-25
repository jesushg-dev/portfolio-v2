"use client";

import type { ReactNode } from "react";
import { X } from "lucide-react";

import { MediaImage } from "@/components/shared/media-image";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useBodyOverlayLock } from "@/hooks/use-body-overlay-lock";
import { cn } from "@/lib/utils";

export interface ImageLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  src: string;
  alt: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  footer?: ReactNode;
  closeAriaLabel?: string;
  className?: string;
  imageClassName?: string;
}

export function ImageLightbox({
  isOpen,
  onClose,
  src,
  alt,
  title,
  subtitle,
  footer,
  closeAriaLabel = "Cerrar",
  className,
  imageClassName,
}: ImageLightboxProps) {
  useBodyOverlayLock(isOpen);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        aria-label={title ? undefined : alt}
        showCloseButton={false}
        overlayClassName="bg-background/80 supports-backdrop-filter:backdrop-blur-xl z-100"
        className={cn(
          "border-border/70 bg-card/95 text-card-foreground ring-border/20 z-100 flex max-h-[92vh] w-[calc(100%-1.5rem)] max-w-4xl flex-col gap-0 overflow-hidden rounded-3xl border p-0 shadow-2xl ring-1 backdrop-blur-2xl sm:max-w-4xl",
          className,
        )}
      >
        {/* Header */}
        <div className="border-border/60 bg-muted/20 flex items-center justify-between border-b px-6 py-4">
          <div className="min-w-0 flex-1 pr-4">
            {title ? (
              <DialogTitle className="text-foreground truncate text-base leading-normal font-bold tracking-tight sm:text-lg">
                {title}
              </DialogTitle>
            ) : null}
            {subtitle ? (
              <div className="text-muted-foreground mt-0.5 truncate text-xs sm:text-sm">
                {subtitle}
              </div>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeAriaLabel}
            className="border-border/60 hover:bg-muted text-muted-foreground hover:text-foreground focus-visible:ring-primary inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-all hover:scale-105 focus-visible:ring-2 focus-visible:outline-none active:scale-95"
          >
            <X className="size-4.5" aria-hidden="true" />
          </button>
        </div>

        {/* Credential Image Viewport */}
        <div className="bg-muted/10 relative flex min-h-64 flex-1 items-center justify-center overflow-hidden p-4 sm:p-8">
          <div className="border-border/80 bg-background/95 ring-border/30 relative flex max-h-[58vh] max-w-full items-center justify-center rounded-2xl border p-2 shadow-2xl ring-1">
            <MediaImage
              src={src}
              alt={alt}
              width={960}
              height={640}
              unoptimized
              className={cn(
                "h-auto max-h-[54vh] w-auto max-w-full rounded-xl object-contain drop-shadow-sm",
                imageClassName,
              )}
            />
          </div>
        </div>

        {/* Details & Actions Footer */}
        {footer ? (
          <div className="border-border/60 bg-card/70 border-t px-6 py-4 sm:px-7">
            {footer}
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export default ImageLightbox;
