export const LOGIN_PAGE_CLASS_NAME =
  "flex flex-1 flex-col bg-surface-soft px-4 pb-8 pt-7 lg:items-center lg:px-10 lg:pb-[88px] lg:pt-[72px]";

export const LOGIN_METADATA_TITLE = "Вхід";

export const LOGIN_CODE_LENGTH = 4;

export const LOGIN_EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** `+380`, `380` or a bare `0`, followed by the nine digits of a Ukrainian mobile number. */
export const LOGIN_PHONE_PATTERN = /^(?:\+?38)?0\d{9}$/;
export const LOGIN_PHONE_SEPARATORS_PATTERN = /[\s()-]/g;
export const LOGIN_NON_DIGIT_PATTERN = /\D/g;

/** Page Google sends its popup back to; it relays the ID token over `LOGIN_GOOGLE_CHANNEL_NAME`. */
export const LOGIN_GOOGLE_CALLBACK_PATH = "/login/google";
/**
 * A same-origin `BroadcastChannel`, not `window.opener`: Google's pages may cut the opener link
 * (Cross-Origin-Opener-Policy), while the channel keeps working whatever the popup went through.
 */
export const LOGIN_GOOGLE_CHANNEL_NAME = "ocean-google-sign-in";
