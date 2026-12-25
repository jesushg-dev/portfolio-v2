import { getPublicImageSize } from "@/lib/images/public-image-size";
import { SITE_URL } from "@/lib/seo/site-url";

const CLOUDINARY_UPLOAD_RE =
  /^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(v\d+\/.+)$/;
const SOCIAL_SIZE = { width: 1200, height: 630 };

export interface SocialImage {
  url: string;
  width?: number;
  height?: number;
}

/** Absolute image for link previews, with its size whenever it is known. */
export function resolveSocialImage(source: string): SocialImage {
  const cloudinary = CLOUDINARY_UPLOAD_RE.exec(source);
  if (cloudinary) {
    const [, base, asset] = cloudinary;
    return {
      url: `${base}c_fill,g_north,w_${SOCIAL_SIZE.width},h_${SOCIAL_SIZE.height},f_jpg,q_auto/${asset}`,
      ...SOCIAL_SIZE,
    };
  }

  return {
    url: new URL(source, SITE_URL).href,
    ...getPublicImageSize(source),
  };
}
