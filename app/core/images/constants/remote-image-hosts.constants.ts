/**
 * Hosts `next/image` may optimize (`images.remotePatterns` in `next.config.ts` is built from this
 * list). Editable copy pointing anywhere else falls back to the built-in image, because the
 * optimizer would refuse it and the hero would render broken.
 */
export const REMOTE_IMAGE_HOSTS: readonly string[] = ["images.unsplash.com", "res.cloudinary.com"];

export const REMOTE_IMAGE_PROTOCOL = "https";
