import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { Metadata } from "next";

import type { Locale } from "@/i18n/config";
import { buildNotFoundMetadata } from "@/lib/public-site/metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildNotFoundMetadata(locale as Locale);
}

/** Unknown public URLs keep the site layout, language and menu. */
export default async function MissingPage() {
  // Arbitrary URLs must not fill the page cache.
  await connection();
  notFound();
}
