import type { Metadata } from "next";

/** Fallback for the editable `site` copy (`siteName`), used while the API is unavailable. */
export const SITE_NAME = "Ocean Shop";

/** Resolves canonical and Open Graph URLs; falls back to the dev server so builds never fail on it. */
export const SITE_URL = process.env.SITE_URL ?? "http://localhost:3002";

/** Fallback for the editable `site` copy (`seoDescription`). */
export const SITE_DESCRIPTION =
  "Ocean Shop — інтернет-магазин смартфонів, планшетів, ноутбуків та аксесуарів з доставкою по Україні.";

/** Between a page title and the site name: "FAQ | Ocean Shop". */
export const SEO_TITLE_SEPARATOR = " | ";

/** Placeholder Next replaces with a page's own title in the root layout's title template. */
export const SEO_TITLE_TEMPLATE_PLACEHOLDER = "%s";

export const SEO_LOCALE = "uk_UA";

/** Search engines cut snippets at roughly this length, so derived descriptions stop here. */
export const SEO_DESCRIPTION_MAX_LENGTH = 160;

export const SEO_DESCRIPTION_ELLIPSIS = "…";

/** Headline of the link preview when the site itself (not a product or page) is shared. */
export const SEO_SHARE_TITLE = "OCEAN MARKETPLACE";

/** Served by `app/og-image/route.tsx`: the logo tile messengers show beside the shared link. */
export const SEO_OG_IMAGE_PATH = "/og-image";

/** Square, so messengers show it as a logo thumbnail rather than a wide banner. */
export const SEO_OG_IMAGE_SIZE = { width: 512, height: 512 };

export const SEO_OG_IMAGE_TYPE = "image/png";

export const SEO_OG_TYPE = "website";

/** For pages behind a login or tied to one visitor: kept out of the index, links still followed. */
export const SEO_NO_INDEX_METADATA: Metadata = {
  robots: { index: false, follow: true },
};

/**
 * Private and per-visitor pages. Search results are disallowed too: every term would otherwise be
 * a crawlable page of its own.
 */
export const SEO_ROBOTS_DISALLOWED_PATHS = ["/cabinet", "/checkout", "/login", "/catalog/search"];

export const SEO_SITEMAP_PATH = "/sitemap.xml";

export const SEO_CURRENCY = "UAH";

export const SCHEMA_ORG_CONTEXT = "https://schema.org";

export const SCHEMA_ORG_IN_STOCK = "https://schema.org/InStock";

export const SCHEMA_ORG_OUT_OF_STOCK = "https://schema.org/OutOfStock";
