import type { Metadata } from "next";

import { createPublicTranslatedMetadata } from "@/lib/public-site/metadata";

export function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  return createPublicTranslatedMetadata(params, {
    namespace: "main.timeline",
    titleKey: "metaTitle",
    descriptionKey: "metaDescription",
    href: "/timeline",
  });
}
