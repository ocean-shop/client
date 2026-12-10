/**
 * Clips the bottom border of the last row in each column: the list is pulled 1px under the
 * clipping wrapper, so separators show only between rows.
 */
export const PRODUCT_LANDING_SPECS_CLIP_CLASS_NAME = "overflow-hidden";
export const PRODUCT_LANDING_SPECS_LIST_CLASS_NAME = "-mb-px grid";
export const PRODUCT_LANDING_SPECS_LIST_WIDE_CLASS_NAME = "lg:grid-cols-2 lg:gap-x-16";

export const PRODUCT_LANDING_SPECS_ROW_CLASS_NAME =
  "flex flex-col gap-0.5 border-b border-surface py-3 sm:flex-row sm:items-baseline sm:gap-6 lg:py-3.5";

export const PRODUCT_LANDING_SPECS_LABEL_CLASS_NAME =
  "text-sm leading-[1.5] text-muted sm:w-2/5 sm:flex-none";

export const PRODUCT_LANDING_SPECS_VALUE_CLASS_NAME =
  "text-pretty text-sm font-medium leading-[1.5] text-foreground";
