export const MOBILE_HERO_IMAGE_URL =
  "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80";

export const MOBILE_HERO_IMAGE_SIZES = "100vw";

/** Same as the desktop hero: show a product photo whole and blend its white into the frame. */
export const MOBILE_HERO_IMAGE_CLASS_NAME = "object-contain p-3 mix-blend-multiply";

/** From `lg` the mobile hero is hidden, so its <picture> swaps to a blank image there. */
export const MOBILE_HERO_IMAGE_HIDDEN_MEDIA = "(min-width: 1024px)";
