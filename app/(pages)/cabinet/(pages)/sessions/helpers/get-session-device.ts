import {
  SESSIONS_BROWSER_RULES,
  SESSIONS_DEVICE_LABEL_SEPARATOR,
  SESSIONS_PLATFORM_RULES,
  SESSIONS_UNKNOWN_DEVICE,
} from "../constants/sessions.constants";
import type { UserSessionDevice } from "../types/sessions.types";

/**
 * A readable device name and icon from a user agent, e.g. "Chrome 131 · macOS". The backend
 * stores no device name, so this is all there is; unknown agents get a generic label.
 */
export const getSessionDeviceHelper = (userAgent: string | null): UserSessionDevice => {
  if (!userAgent) return SESSIONS_UNKNOWN_DEVICE;

  const browserRule = SESSIONS_BROWSER_RULES.find(({ pattern }) => pattern.test(userAgent));
  const browserVersion = browserRule ? userAgent.match(browserRule.pattern)?.[1] : undefined;
  const browser = browserRule ? [browserRule.name, browserVersion].filter(Boolean).join(" ") : null;
  const platform = SESSIONS_PLATFORM_RULES.find(({ pattern }) => pattern.test(userAgent));

  if (!browser && !platform) return SESSIONS_UNKNOWN_DEVICE;

  return {
    label: [browser, platform?.name].filter(Boolean).join(SESSIONS_DEVICE_LABEL_SEPARATOR),
    icon: platform?.icon ?? SESSIONS_UNKNOWN_DEVICE.icon,
  };
};
