import { NextResponse } from "next/server";

import { locales, type Locale } from "@/i18n/config";
import { isValidCvDesign } from "@/features/cv/lib/cv-design";
import { limitCvFileRequests } from "@/features/cv/lib/cv-file-rate-limit";
import { getCvPdfDownload } from "@/features/cv/lib/get-cv-pdf-download";
import { resolveTenant } from "@/lib/tenant/resolve";
import { isPublicCvVisible } from "@/lib/tenant/public-cv";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

function isLocale(value: string | null): value is Locale {
  return value !== null && (locales as readonly string[]).includes(value);
}

export async function GET(request: Request) {
  const tenant = await resolveTenant();
  if (!tenant || !isPublicCvVisible(tenant)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const limited = await limitCvFileRequests(request.headers);
  if (limited) return limited;

  const { searchParams } = new URL(request.url);
  const localeParam = searchParams.get("locale");
  const locale: Locale = isLocale(localeParam)
    ? localeParam
    : tenant.defaultLocale;
  const paginatePages = searchParams.get("paginate") === "1";
  const designParam = searchParams.get("design");
  const design = isValidCvDesign(designParam) ? designParam : undefined;

  try {
    const result = await getCvPdfDownload(
      tenant.userId,
      tenant.username,
      locale,
      tenant.defaultLocale,
      { paginatePages, design },
    );

    const buffer =
      result?.buffer ??
      (result?.url
        ? await fetch(result.url, { cache: "no-store" })
            .then((r) => r.arrayBuffer())
            .then((b) => Buffer.from(b))
        : null);

    if (!buffer || !result?.fileName) {
      return NextResponse.json({ error: "CV not found" }, { status: 404 });
    }

    const encodedFileName = encodeURIComponent(result.fileName);

    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="${result.fileName}"; filename*=UTF-8''${encodedFileName}`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("[cv/pdf] generation failed", error);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 },
    );
  }
}
