import { type ReactNode } from "react";
import type { FC } from "react";
import { getTranslations } from "next-intl/server";

import Footer from "./app-footer";
import Header from "./app-header";
import ScrollToTopLazy from "../custom-ui/scroll-to-top-lazy";
import type { ProcessNavPage } from "@/lib/process-pages/process-nav-page";
import { getPublicLocale } from "@/lib/public-site/locale";
import type { SiteBrand } from "@/lib/site-brand/site-brand";

interface ILayoutProps {
  children: ReactNode;
  cvPublic?: boolean;
  processNavPages?: ProcessNavPage[];
  siteBrand: SiteBrand;
}

const Layout: FC<ILayoutProps> = async ({
  children,
  cvPublic = true,
  processNavPages = [],
  siteBrand,
}) => {
  const t = await getTranslations({
    locale: await getPublicLocale(),
    namespace: "global.header",
  });

  return (
    <>
      <a
        href="#main-content"
        className="bg-primary text-primary-foreground focus-visible:ring-ring fixed top-2 left-2 z-100 -translate-y-20 rounded-lg px-4 py-3 text-sm font-semibold focus:translate-y-0 focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:outline-hidden"
      >
        {t("skipToContent")}
      </a>
      <Header siteBrand={siteBrand} />
      <main
        id="main-content"
        tabIndex={-1}
        className="flex min-h-screen flex-col justify-between outline-hidden"
      >
        {children}
        <ScrollToTopLazy />
      </main>
      <Footer
        cvPublic={cvPublic}
        processNavPages={processNavPages}
        siteBrand={siteBrand}
      />
    </>
  );
};

export default Layout;
