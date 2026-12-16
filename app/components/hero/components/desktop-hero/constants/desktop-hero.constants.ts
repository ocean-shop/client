export const DESKTOP_HERO_HEADING_LINES = ["Знижки до −40%", "на колекцію"];

export const DESKTOP_HERO_DESCRIPTION = "Мінус 200 ₴ на перше онлайн-замовлення з промокодом";

export const DESKTOP_HERO_CTA_LABEL = "Переглянути товар";

export const DESKTOP_HERO_IMAGE_URL =
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80";

/** Right half of the two-column hero, capped by the 1600px page width. */
export const DESKTOP_HERO_IMAGE_SIZES = "(min-width: 1600px) 736px, 50vw";

/**
 * The banner is usually a product photo on white: show it whole instead of cropping and upscaling
 * it into the wide frame, and blend the white background into the frame color.
 */
export const DESKTOP_HERO_IMAGE_CLASS_NAME = "object-contain p-6 mix-blend-multiply";

/** Below `lg` the desktop hero is hidden, so its <picture> swaps to a blank image there. */
export const DESKTOP_HERO_IMAGE_HIDDEN_MEDIA = "(max-width: 1023.98px)";
