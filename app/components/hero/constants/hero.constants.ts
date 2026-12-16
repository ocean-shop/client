export const HERO_EYEBROW_LABEL = "Сезонний сейл";

export const HERO_PROMO_CODE = "OCEAN2025";

/** Trailing icon of the "view product" button, in both hero layouts. */
export const HERO_CTA_ICON = "arrow_forward";

export const HERO_IMAGE_ALT = "Сезонна колекція Ocean";

/** "Сезонний сейл · до 31 грудня": the end date is rendered on the server, so no countdown JS. */
export const HERO_SALE_ENDS_PREFIX = "до";

export const HERO_SALE_ENDS_SEPARATOR = " · ";

/** Sale end dates are set for Ukraine, wherever the server runs. */
export const HERO_SALE_ENDS_FORMAT = new Intl.DateTimeFormat("uk-UA", {
  day: "numeric",
  month: "long",
  timeZone: "Europe/Kyiv",
});
