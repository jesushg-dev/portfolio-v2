import { getTranslations } from "next-intl/server";

import { buttonVariants } from "@/components/ui/button";
import { Link } from "@/i18n/routing";
import { getPublicLocale } from "@/lib/public-site/locale";

export default async function NotFound() {
  const t = await getTranslations({
    locale: await getPublicLocale(),
    namespace: "global.notFound",
  });

  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-4 px-4 pt-28 pb-16 text-center">
      <p className="text-primary text-6xl font-bold tracking-tight">404</p>
      <h1 className="text-foreground text-3xl font-bold tracking-tight">
        {t("title")}
      </h1>
      <p className="text-muted-foreground">{t("description")}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        <Link href="/" className={buttonVariants({ size: "lg" })}>
          {t("home")}
        </Link>
        <Link
          href="/projects"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          {t("projects")}
        </Link>
        <Link
          href="/blog"
          className={buttonVariants({ variant: "outline", size: "lg" })}
        >
          {t("blog")}
        </Link>
      </div>
    </section>
  );
}
