import {
  REMOTE_IMAGE_HOSTS,
  REMOTE_IMAGE_PROTOCOL,
} from "@/app/core/images/constants/remote-image-hosts.constants";

/** An `https` image on a host `next/image` is allowed to optimize, or `fallback`. */
export const readContentImageUrlHelper = <TFallback extends string | null>(
  value: unknown,
  fallback: TFallback
): string | TFallback => {
  if (typeof value !== "string" || !URL.canParse(value)) return fallback;

  const { protocol, hostname } = new URL(value);

  return protocol === `${REMOTE_IMAGE_PROTOCOL}:` && REMOTE_IMAGE_HOSTS.includes(hostname)
    ? value
    : fallback;
};
