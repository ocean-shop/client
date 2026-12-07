import type { ApiActionMessageFailure } from "@/app/core/api/types/api.types";
import type {
  UserSessionBrowserRule,
  UserSessionDevice,
  UserSessionPlatformRule,
} from "../types/sessions.types";

export const SESSIONS_CLIENT_API_URL = `${process.env.API_BASE_URL}/user/client/sessions`;
export const SESSIONS_REVOKE_OTHERS_API_URL = `${SESSIONS_CLIENT_API_URL}/revoke-others`;

/** Session ids are UUIDs; anything else is rejected before it reaches the backend. */
export const SESSIONS_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const SESSIONS_INVALID_ID_FAILURE: ApiActionMessageFailure = {
  ok: false,
  status: 400,
  message: null,
};

export const SESSIONS_LOCALE = "uk-UA";
/** Pages render on the server (UTC), so times are pinned to the shop's time zone. */
export const SESSIONS_TIME_ZONE = "Europe/Kyiv";
export const SESSIONS_DATE_FORMAT: Intl.DateTimeFormatOptions = {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: SESSIONS_TIME_ZONE,
};
export const SESSIONS_TIME_FORMAT: Intl.DateTimeFormatOptions = {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: SESSIONS_TIME_ZONE,
};
/** Date parts kept from `formatToParts`, which drops the trailing " р." of "2 груд. 2026 р.". */
export const SESSIONS_DATE_PART_TYPES: Intl.DateTimeFormatPartTypes[] = ["day", "month", "year"];
export const SESSIONS_DATE_PART_SEPARATOR = " ";

export const SESSIONS_MS_PER_DAY = 24 * 60 * 60 * 1000;
export const SESSIONS_TIME_LEFT_PREFIX = "ще";
export const SESSIONS_TIME_LEFT_UNDER_DAY = "менше доби";
export const SESSIONS_DAY_WORD_FORMS: Partial<Record<Intl.LDMLPluralRule, string>> = {
  one: "день",
  few: "дні",
  many: "днів",
  other: "дня",
};

export const SESSIONS_EMPTY_VALUE = "—";
export const SESSIONS_LOCATION_SEPARATOR = ", ";
export const SESSIONS_DEVICE_LABEL_SEPARATOR = " · ";

export const SESSIONS_UNKNOWN_DEVICE: UserSessionDevice = {
  label: "Невідомий пристрій",
  icon: "devices",
};

/** Checked in order: Edge, Opera and Samsung Internet also carry a "Chrome/" token. */
export const SESSIONS_BROWSER_RULES: UserSessionBrowserRule[] = [
  { pattern: /Edg(?:A|iOS)?\/(\d+)/, name: "Edge" },
  { pattern: /(?:OPR|Opera)\/(\d+)/, name: "Opera" },
  { pattern: /SamsungBrowser\/(\d+)/, name: "Samsung Internet" },
  { pattern: /(?:Firefox|FxiOS)\/(\d+)/, name: "Firefox" },
  { pattern: /(?:Chrome|CriOS)\/(\d+)/, name: "Chrome" },
  { pattern: /Version\/(\d+)[\d.]*.*Safari\//, name: "Safari" },
];

/** Checked in order: iPhone and iPad user agents also say "Mac OS X", Android ones "Linux". */
export const SESSIONS_PLATFORM_RULES: UserSessionPlatformRule[] = [
  { pattern: /iPhone|iPod/, name: "iPhone", icon: "phone_iphone" },
  { pattern: /iPad/, name: "iPad", icon: "tablet_mac" },
  { pattern: /Android/, name: "Android", icon: "android" },
  { pattern: /Windows/, name: "Windows", icon: "desktop_windows" },
  { pattern: /Macintosh|Mac OS X/, name: "macOS", icon: "laptop_mac" },
  { pattern: /CrOS/, name: "ChromeOS", icon: "laptop_chromebook" },
  { pattern: /Linux/, name: "Linux", icon: "computer" },
];
