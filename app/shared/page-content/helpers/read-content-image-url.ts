import { readRemoteImageUrlHelper } from "@/app/core/images/helpers/read-remote-image-url";

/** An `https` image on a host `next/image` is allowed to optimize, or `fallback`. */
export const readContentImageUrlHelper = (value: unknown, fallback: string): string =>
  readRemoteImageUrlHelper(value) ?? fallback;
