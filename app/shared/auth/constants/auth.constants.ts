import type {
  AuthSessionActionResult,
  RequestClientOtpResult,
  SocialAuthProvider,
} from "../types/auth.types";

export const AUTH_LOGIN_PAGE_PATH = "/login";
export const AUTH_HOME_PAGE_PATH = "/";
export const AUTH_CABINET_PAGE_PATH = "/cabinet";
/** Query param the proxy puts on `/login` so the user lands back where they were sent from. */
export const AUTH_REDIRECT_PARAM = "redirect";
/** Path prefixes that need a signed-in user; the proxy sends everyone else to `/login`. */
export const AUTH_PROTECTED_PATHS = [AUTH_CABINET_PAGE_PATH];

export const AUTH_API_URL = `${process.env.API_BASE_URL}/user/auth`;
export const AUTH_CLIENT_API_URL = `${AUTH_API_URL}/client`;

/**
 * The backend sees this server, not the visitor, so the visitor's IP is forwarded in this header
 * and recorded against the session (shown on the cabinet's "Активні сесії" page).
 */
export const AUTH_CLIENT_IP_HEADER = "X-Client-Ip";
/** Set by the hosting proxy; `x-real-ip` is a single address, `x-forwarded-for` a list. */
export const AUTH_REAL_IP_HEADER = "x-real-ip";
export const AUTH_FORWARDED_FOR_HEADER = "x-forwarded-for";
export const AUTH_FORWARDED_FOR_SEPARATOR = ",";
/** Longest textual IPv6 address; anything longer is not an IP. */
export const AUTH_CLIENT_IP_MAX_LENGTH = 45;

/** Reported when the backend accepted the code but sent no tokens back: a bad gateway reply. */
export const AUTH_MISSING_SESSION_STATUS = 502;

export const AUTH_ACCESS_TOKEN_COOKIE = "access_token";
export const AUTH_REFRESH_TOKEN_COOKIE = "client_refresh_token";

/** A minute shorter than the 15-minute JWT so the cookie never outlives the token it holds. */
export const AUTH_ACCESS_TOKEN_MAX_AGE_SECONDS = 14 * 60;
export const AUTH_REFRESH_TOKEN_MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

export const AUTH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
} as const;

/**
 * How long a finished refresh is reused for the same refresh token, so parallel requests that
 * still carry the old cookies do not rotate it a second time and get rejected.
 */
export const AUTH_REFRESH_REUSE_MS = 10_000;

/** Every email has one and no phone number does, which is enough to tell the two logins apart. */
export const AUTH_EMAIL_LOGIN_MARKER = "@";

/** Returned when a phone login is requested while the shop has phone login switched off. */
export const AUTH_PHONE_LOGIN_DISABLED_FAILURE: RequestClientOtpResult = { ok: false, status: 400 };

/** Order of the "sign in with" buttons. */
export const AUTH_SOCIAL_PROVIDERS: readonly SocialAuthProvider[] = ["google", "apple"];

/**
 * Holds the nonce the provider must sign into the ID token. Keeping it in an httpOnly cookie ties
 * the token to this browser: a token obtained elsewhere carries a different nonce and is rejected.
 */
export const AUTH_SOCIAL_NONCE_COOKIE = "social_login_nonce";
/** Time to pick an account in the provider's window before the attempt has to be restarted. */
export const AUTH_SOCIAL_NONCE_MAX_AGE_SECONDS = 15 * 60;

/** Same bounds as the backend; they only reject junk early. */
export const AUTH_SOCIAL_ID_TOKEN_MAX_LENGTH = 4096;
export const AUTH_SOCIAL_FULL_NAME_MAX_LENGTH = 300;

export const AUTH_SOCIAL_INVALID_INPUT_FAILURE: AuthSessionActionResult = {
  ok: false,
  status: 400,
  message: null,
};
/** The nonce cookie expired or was already used, e.g. by a sign-in in another tab. */
export const AUTH_SOCIAL_EXPIRED_NONCE_FAILURE: AuthSessionActionResult = {
  ok: false,
  status: 400,
  message: "Час на вхід вичерпано. Спробуйте ще раз.",
};
