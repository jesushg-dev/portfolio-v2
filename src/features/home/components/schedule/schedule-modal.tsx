"use client";

import { XCircle } from "lucide-react";
import { useTranslations } from "next-intl";
import { InlineWidget } from "react-calendly";

import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { useBodyOverlayLock } from "@/hooks/use-body-overlay-lock";
import { useRouter } from "@/i18n/routing";
import { CALENDLY_PAGE_SETTINGS } from "@/utils/calendly-url";

import { CalendlyLoading } from "./calendly-loading";

interface ScheduleModalProps {
  calendlyUrl: string;
}

export function ScheduleModal({ calendlyUrl }: ScheduleModalProps) {
  const t = useTranslations("main.contact");
  const router = useRouter();
  const url = calendlyUrl.trim();

  useBodyOverlayLock(Boolean(url));

  if (!url) return null;

  return (
    <Dialog open onOpenChange={(open) => !open && router.back()}>
      <DialogContent
        showCloseButton={false}
        className="border-border/40 bg-card text-card-foreground z-100 flex w-[calc(100%-2rem)] flex-col gap-0 overflow-hidden rounded-2xl border p-0 shadow-2xl sm:max-w-4xl"
      >
        <div className="flex items-center justify-between gap-4 py-2 pr-2 pl-6">
          <DialogTitle>{t("schedulePageTitle")}</DialogTitle>
          <button
            type="button"
            aria-label={t("scheduleClose")}
            onClick={() => router.back()}
            className="text-muted-foreground hover:text-foreground focus-visible:ring-ring flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:ring-2 focus-visible:outline-none"
          >
            <XCircle className="size-6" aria-hidden="true" />
          </button>
        </div>
        <InlineWidget
          url={url}
          pageSettings={CALENDLY_PAGE_SETTINGS}
          className="calendly-inline-widget-dark relative"
          LoadingSpinner={CalendlyLoading}
          styles={{
            minWidth: "100%",
            height: "min(44rem, calc(100dvh - 7rem))",
            background: "transparent",
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
