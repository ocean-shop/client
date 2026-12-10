import type {
  ProductLandingBlockWidth,
  ProductLandingSectionType,
} from "../types/product-landing.types";

/** The only landing format this storefront knows how to draw; other versions are skipped. */
export const PRODUCT_LANDING_CONTENT_VERSION = 1;

export const PRODUCT_LANDING_TITLE = "Про товар";
export const PRODUCT_LANDING_TITLE_ID = "product-landing-title";

export const PRODUCT_LANDING_CLASS_NAME =
  "mx-auto flex max-w-page flex-col gap-3.5 px-4.5 pb-10 lg:gap-6 lg:px-10 lg:pb-16";

/** Matches the "Супутні товари" heading below, so the two read as sections of one page. */
export const PRODUCT_LANDING_TITLE_CLASS_NAME =
  "font-heading text-lg font-semibold tracking-[-.02em] text-foreground lg:text-[28px] lg:tracking-[-.025em]";

/** One white surface holds every section, so the landing reads as a single story. */
export const PRODUCT_LANDING_PANEL_CLASS_NAME =
  "grid overflow-hidden rounded-2xl bg-background lg:grid-cols-2 lg:rounded-3xl";

/** Sections are separated by hairlines instead of gaps between cards. */
export const PRODUCT_LANDING_BLOCK_CLASS_NAME =
  "border-t border-surface p-5 first:border-t-0 sm:p-8 lg:p-12";

export const PRODUCT_LANDING_BLOCK_WIDTH_CLASS_NAMES: Record<ProductLandingBlockWidth, string> = {
  full: "lg:col-span-2",
  "half-start": "",
  "half-end": "lg:border-l",
};

/** Specs and FAQ are both short lists, so when a landing has both they share a row. */
export const PRODUCT_LANDING_PAIRED_BLOCK_WIDTHS: Partial<
  Record<ProductLandingSectionType, ProductLandingBlockWidth>
> = {
  specs: "half-start",
  faq: "half-end",
};

/** Every section stacks its header (eyebrow and title) above its content. */
export const PRODUCT_LANDING_SECTION_CLASS_NAME = "flex flex-col gap-5 lg:gap-8";
export const PRODUCT_LANDING_SECTION_HEADER_CLASS_NAME = "flex flex-col gap-2.5 lg:gap-3.5";

export const PRODUCT_LANDING_SECTION_TITLE_CLASS_NAME =
  "text-balance font-heading text-xl font-semibold leading-[1.25] tracking-[-.02em] text-foreground lg:text-[28px] lg:tracking-[-.025em]";
