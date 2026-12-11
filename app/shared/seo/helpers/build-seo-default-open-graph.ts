import type { Metadata } from "next";
import {
  SEO_LOCALE,
  SEO_OG_IMAGE_PATH,
  SEO_OG_IMAGE_SIZE,
  SEO_OG_IMAGE_TYPE,
  SEO_OG_TYPE,
  SEO_SHARE_TITLE,
} from "../constants/seo.constants";
import type { SiteSeo } from "../types/seo.types";

/** The site-wide card; a page setting `openGraph` replaces it whole, so pages spread it. */
export const buildSeoDefaultOpenGraphHelper = ({
  siteName,
  description,
}: SiteSeo): NonNullable<Metadata["openGraph"]> => {
  return {
    type: SEO_OG_TYPE,
    siteName,
    locale: SEO_LOCALE,
    title: SEO_SHARE_TITLE,
    description,
    images: [
      { url: SEO_OG_IMAGE_PATH, ...SEO_OG_IMAGE_SIZE, type: SEO_OG_IMAGE_TYPE, alt: siteName },
    ],
  };
};
