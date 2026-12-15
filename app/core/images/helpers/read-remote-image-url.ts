import {
  REMOTE_IMAGE_HOSTS,
  REMOTE_IMAGE_PROTOCOL,
} from "@/app/core/images/constants/remote-image-hosts.constants";

/** An `https` image URL on a host `next/image` may optimize, or `null`. Never throws. */
export const readRemoteImageUrlHelper = (value: unknown): string | null => {
  if (typeof value !== "string" || !URL.canParse(value)) return null;

  const { protocol, hostname } = new URL(value);

  return protocol === `${REMOTE_IMAGE_PROTOCOL}:` && REMOTE_IMAGE_HOSTS.includes(hostname)
    ? value
    : null;
};
