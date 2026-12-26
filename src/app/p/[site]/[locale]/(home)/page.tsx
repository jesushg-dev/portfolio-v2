import { getPublicLocale } from "@/lib/public-site/locale";
import { api } from "@/trpc/server";
import Hero from "@/features/home/components/hero";
import Portfolio from "@/features/home/components/portfolio";
import Experience from "@/features/home/components/experience";
import Services from "@/features/home/components/services";
import Skills from "@/features/home/components/skills";
import SocialProof from "@/features/home/components/social-proof";
import HomeBlog from "@/features/home/components/blog";
import Contact from "@/features/home/components/contact";
import HomeSection from "@/features/home/components/home-section";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { pickPublicRouteMessages } from "@/lib/public-site/messages";
import { getCachedHeroPublic } from "@/lib/hero/get-cached-hero-public";
import { getSiteOwner } from "@/lib/public-site/site-owner";
import { serializeJsonLd } from "@/lib/seo/serialize-json-ld";
import { getCachedSoftSkillsPublic } from "@/lib/soft-skills/get-cached-soft-skills-public";
import {
  GITHUB_PROFILE_URL,
  LINKEDIN_PROFILE_URL,
  SITE_NAME,
  TWITTER_PROFILE_URL,
} from "@/lib/seo/site";

export { generateMetadata } from "./metadata";

export default async function Home() {
  const locale = await getPublicLocale();
  const [stats, testimonials, messages, skills, softSkills, owner, hero] =
    await Promise.all([
      api.portfolio.getStatsPublic({ locale }),
      api.portfolio.getTestimonialsPublic({ locale, limit: 3 }),
      getMessages({ locale }),
      api.portfolio.getSkills({ locale }),
      getCachedSoftSkillsPublic(locale),
      getSiteOwner(),
      getCachedHeroPublic(locale),
    ]);

  const personJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${owner.url}/#website`,
        url: owner.url,
        name: owner.isPrimary ? SITE_NAME : owner.name,
        inLanguage: locale,
      },
      {
        "@type": "Person",
        "@id": `${owner.url}/#person`,
        name: owner.name,
        url: owner.url,
        jobTitle: hero?.heroSubtitle ?? undefined,
        ...(owner.isPrimary
          ? {
              sameAs: [
                GITHUB_PROFILE_URL,
                LINKEDIN_PROFILE_URL,
                TWITTER_PROFILE_URL,
              ],
            }
          : {}),
        knowsAbout: skills.map((s) => s.title),
      },
    ],
  };

  return (
    <NextIntlClientProvider
      messages={pickPublicRouteMessages(messages, "home")}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(personJsonLd) }}
      />
      <Hero stats={stats} />

      <HomeSection id="portfolio" estimatedHeight="36rem">
        <Portfolio />
      </HomeSection>

      <HomeSection id="experience" estimatedHeight="36rem">
        <Experience />
      </HomeSection>

      <HomeSection id="testimonials" estimatedHeight="36rem">
        <SocialProof
          testimonials={testimonials}
          proofItems={softSkills.items}
          metrics={softSkills.metrics ?? []}
        />
      </HomeSection>

      <HomeSection id="services" estimatedHeight="32rem">
        <Services />
      </HomeSection>

      <HomeSection id="skills" estimatedHeight="32rem">
        <Skills locale={locale} skills={skills} />
      </HomeSection>

      <div data-blog-contact-story className="bg-background relative isolate">
        <div id="blog" className="home-section scroll-mt-24">
          <HomeBlog locale={locale} />
        </div>
        <div id="contact" className="home-section scroll-mt-24">
          <Contact />
        </div>
      </div>
    </NextIntlClientProvider>
  );
}
