import type { Metadata } from "next";

import { resolveSocialImage } from "./social-image";

export { SITE_URL } from "./site-url";

export const OWNER_NAME = "Jesús Hernández";

export const SITE_NAME = "Jesús Hernández Portfolio";

export const DEFAULT_OG_IMAGE =
  "https://res.cloudinary.com/js-media/image/upload/v1784232689/portfolio/pages/home_csgb00.png";

export const TWITTER_HANDLE = "@jesus_hg";

export const TWITTER_PROFILE_URL = "https://twitter.com/jesus_hg";

export const GITHUB_PROFILE_URL = "https://github.com/jesushg-dev";

export const LINKEDIN_PROFILE_URL = "https://www.linkedin.com/in/jesushg-dev";

interface SocialMetadataInput {
  title: string;
  description?: string;
  url: string;
  imageUrl?: string;
  imageAlt?: string;
  siteName?: string;
}

export function buildSocialMetadata({
  title,
  description,
  url,
  imageUrl = DEFAULT_OG_IMAGE,
  imageAlt,
  siteName = SITE_NAME,
}: SocialMetadataInput): Pick<Metadata, "openGraph" | "twitter"> {
  const image = resolveSocialImage(imageUrl);

  return {
    openGraph: {
      title,
      description,
      url,
      siteName,
      type: "website",
      images: [{ ...image, alt: imageAlt ?? title }],
    },
    twitter: {
      card: "summary_large_image",
      site: siteName === SITE_NAME ? TWITTER_HANDLE : undefined,
      title,
      description,
      images: [image.url],
    },
  };
}
