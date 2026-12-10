import type { ProductAiLandingIcon } from "@/app/shared/products/types/products.types";

/** The landing names icons by meaning; these are the Material Symbols drawn for them. */
export const PRODUCT_LANDING_FEATURE_ICONS: Record<ProductAiLandingIcon, string> = {
  check: "check",
  star: "star",
  shield: "shield",
  truck: "local_shipping",
  gift: "redeem",
  heart: "favorite",
  leaf: "eco",
  sparkles: "auto_awesome",
  clock: "schedule",
  award: "workspace_premium",
  zap: "bolt",
  droplet: "water_drop",
  sun: "light_mode",
  snowflake: "ac_unit",
  package: "inventory_2",
  ruler: "straighten",
  "thumbs-up": "thumb_up",
  wave: "waves",
};

/** Drawn for an icon key the storefront does not know yet. */
export const PRODUCT_LANDING_FEATURE_FALLBACK_ICON = "check";

export const PRODUCT_LANDING_FEATURES_GRID_CLASS_NAME =
  "grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:gap-x-12 lg:gap-y-10";

/** Two or four benefits fill a row evenly; any other count wraps in rows of three. */
export const PRODUCT_LANDING_FEATURES_COLUMNS_CLASS_NAMES: Partial<Record<number, string>> = {
  2: "lg:grid-cols-2",
  4: "lg:grid-cols-4",
};
export const PRODUCT_LANDING_FEATURES_DEFAULT_COLUMNS_CLASS_NAME = "lg:grid-cols-3";

export const PRODUCT_LANDING_FEATURE_CLASS_NAME = "flex flex-col items-start gap-3 lg:gap-3.5";

export const PRODUCT_LANDING_FEATURE_TITLE_CLASS_NAME =
  "text-[15px] font-semibold leading-[1.35] text-foreground lg:text-base";

export const PRODUCT_LANDING_FEATURE_TEXT_CLASS_NAME =
  "text-pretty text-sm leading-[1.6] text-muted";
