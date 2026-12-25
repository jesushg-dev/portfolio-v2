"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

import { Button } from "@/components/ui/button";

export default function PageError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const t = useTranslations("global.pageError");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section
      role="alert"
      className="flex flex-1 flex-col items-center justify-center gap-4 px-4 pt-28 pb-16 text-center"
    >
      <h1 className="text-foreground text-3xl font-bold tracking-tight">
        {t("title")}
      </h1>
      <p className="text-muted-foreground">{t("description")}</p>
      <Button size="lg" onClick={retry}>
        {t("retry")}
      </Button>
    </section>
  );
}
