import type { ProductLandingMediaSide } from "../../../types/product-landing.types";

export const PRODUCT_LANDING_MEDIA_ROW_CLASS_NAME =
  "grid items-center gap-6 lg:grid-cols-2 lg:gap-16";

export const PRODUCT_LANDING_MEDIA_ROW_TEXT_CLASS_NAME = "flex flex-col items-start gap-4 lg:gap-5";

/** Without a photo the text keeps a readable line length instead of spanning the panel. */
export const PRODUCT_LANDING_MEDIA_ROW_TEXT_ONLY_CLASS_NAME = `${PRODUCT_LANDING_MEDIA_ROW_TEXT_CLASS_NAME} max-w-3xl`;

/** On phones the text always leads and the photo follows; wide screens alternate sides. */
export const PRODUCT_LANDING_MEDIA_SIDE_CLASS_NAMES: Record<ProductLandingMediaSide, string> = {
  start: "lg:order-first",
  end: "",
};
