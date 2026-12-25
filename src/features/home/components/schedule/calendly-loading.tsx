"use client";

import { Loader2 } from "lucide-react";
import { useTranslations } from "next-intl";

/** Covers the empty frame until Calendly answers, which can take seconds. */
export function CalendlyLoading() {
  const t = useTranslations("main.contact");

  return (
    <div
      role="status"
      className="text-muted-foreground bg-card absolute inset-0 z-10 flex items-center justify-center gap-2 text-sm"
    >
      <Loader2
        className="size-5 animate-spin motion-reduce:animate-none"
        aria-hidden="true"
      />
      {t("scheduleLoading")}
    </div>
  );
}
