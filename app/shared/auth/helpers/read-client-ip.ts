import {
  AUTH_CLIENT_IP_MAX_LENGTH,
  AUTH_FORWARDED_FOR_HEADER,
  AUTH_FORWARDED_FOR_SEPARATOR,
  AUTH_REAL_IP_HEADER,
} from "../constants/auth.constants";

/**
 * The visitor's IP as the hosting proxy reported it, or `null`. The backend validates the value
 * and only uses it to label the visitor's own session, so a spoofed header harms no one else.
 */
export const readClientIpHelper = (requestHeaders: Headers): string | null => {
  const ip = (
    requestHeaders.get(AUTH_REAL_IP_HEADER) ??
    requestHeaders.get(AUTH_FORWARDED_FOR_HEADER)?.split(AUTH_FORWARDED_FOR_SEPARATOR)[0] ??
    ""
  ).trim();

  return ip && ip.length <= AUTH_CLIENT_IP_MAX_LENGTH ? ip : null;
};
