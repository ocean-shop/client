import type { HeaderBrandVariant } from "../types/header-brand.types";

/**
 * Intrinsic box handed to `next/image`. Both variants use the same size so the desktop and mobile
 * headers request one identical image URL; CSS then fixes the height and lets the width follow the
 * logo's own aspect ratio.
 */
export const HEADER_BRAND_LOGO_WIDTH = 180;

export const HEADER_BRAND_LOGO_HEIGHT = 32;

export const HEADER_BRAND_LINK_CLASS_NAMES: Record<HeaderBrandVariant, string> = {
  desktop: "flex flex-none items-center gap-2",
  mobile: "flex items-center",
};

export const HEADER_BRAND_LOGO_CLASS_NAMES: Record<HeaderBrandVariant, string> = {
  desktop: "h-8 w-auto max-w-[180px] object-contain object-left",
  mobile: "h-7 w-auto max-w-[140px] object-contain object-right",
};

export const HEADER_BRAND_NAME_CLASS_NAMES: Record<HeaderBrandVariant, string> = {
  desktop: "font-heading text-[19px] font-semibold tracking-tight text-foreground",
  mobile: "font-heading text-lg font-semibold text-foreground",
};

export const HEADER_BRAND_ICON_CLASS_NAME =
  "flex h-[26px] w-[26px] items-center justify-center rounded-lg bg-accent text-[17px] text-white";
