export const PRODUCT_LANDING_IMAGE_FRAME_CLASS_NAME =
  "relative isolate aspect-[4/3] w-full overflow-hidden rounded-2xl bg-accent-soft lg:aspect-[3/2]";

/**
 * Product photos are fitted, never cropped. They usually sit on a white or light grey backdrop,
 * which `multiply` melts into the tinted frame instead of leaving a visible rectangle.
 */
export const PRODUCT_LANDING_IMAGE_CLASS_NAME = "object-contain p-6 mix-blend-multiply lg:p-10";

export const PRODUCT_LANDING_IMAGE_SIZES = "(min-width: 1024px) 720px, 100vw";
