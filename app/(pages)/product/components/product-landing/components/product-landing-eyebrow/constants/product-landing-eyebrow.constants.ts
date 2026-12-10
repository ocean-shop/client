import type { ProductLandingSectionType } from "../../../types/product-landing.types";

export const PRODUCT_LANDING_EYEBROW_LABELS: Record<ProductLandingSectionType, string> = {
  hero: "Головне",
  features: "Переваги",
  highlight: "У деталях",
  specs: "Характеристики",
  faq: "Питання й відповіді",
};

export const PRODUCT_LANDING_EYEBROW_CLASS_NAME =
  "flex items-center gap-2.5 text-xs font-semibold tracking-[.04em] text-accent lg:text-[13px]";

export const PRODUCT_LANDING_EYEBROW_NUMBER_CLASS_NAME = "tabular-nums";

export const PRODUCT_LANDING_EYEBROW_RULE_CLASS_NAME = "h-px w-5 bg-accent/40";
