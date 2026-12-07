import type { ApiActionMessageResult } from "@/app/core/api/types/api.types";

/** Where the backend's GeoIP database places the session's IP. */
export type UserSessionLocation = {
  /** ISO 3166-1 alpha-2, e.g. "UA". */
  countryCode: string;
  /** English name from the database, e.g. "Lviv". */
  city: string | null;
};

/** A live session as `user/client/sessions` returns it; dates are ISO strings. */
export type UserSession = {
  id: string;
  userAgent: string | null;
  ipAddress: string | null;
  location: UserSessionLocation | null;
  createdAt: string;
  expiresAt: string;
  /** The session this very request was made with. */
  isCurrent: boolean;
};

/** Result of ending one session or all the others. */
export type UserSessionActionResult = ApiActionMessageResult;

/** What the user agent says about the device, e.g. "Chrome 131 · macOS". */
export type UserSessionDevice = {
  label: string;
  icon: string;
};

/** A browser recognised by its user-agent token; the first capture group is the version. */
export type UserSessionBrowserRule = {
  pattern: RegExp;
  name: string;
};

export type UserSessionPlatformRule = {
  pattern: RegExp;
  name: string;
  icon: string;
};

export type UserSessionDateParts = {
  /** "2 груд. 2026" */
  date: string;
  /** "09:14" */
  time: string;
};

/** A session ready for the table row, the mobile card and the confirm dialog. */
export type UserSessionView = {
  id: string;
  device: UserSessionDevice;
  userAgent: string;
  ipAddress: string;
  /** "Lviv, Україна", or `null` when the IP is unknown or private. */
  location: string | null;
  created: UserSessionDateParts;
  expires: UserSessionDateParts;
  /** "ще 5 днів" */
  timeLeft: string;
  isCurrent: boolean;
};
