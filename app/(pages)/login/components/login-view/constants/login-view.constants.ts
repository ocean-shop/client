import type { LoginIdentifierMode } from "../../../types/login.types";

export const LOGIN_VIEW_CARD_CLASS_NAME =
  "flex w-full flex-col gap-5 rounded-[20px] bg-background px-5 py-6 lg:max-w-[440px] lg:gap-6 lg:p-9 lg:shadow-[0_20px_50px_-36px_color-mix(in_srgb,var(--color-foreground)_35%,transparent)]";

export const LOGIN_IDENTIFIER_ERRORS: Record<LoginIdentifierMode, string> = {
  emailOrPhone: "Вкажіть коректний email або номер у форматі +380 XX XXX XX XX.",
  email: "Вкажіть коректний email.",
};

/** Mirrors the backend, which blocks the code after five wrong attempts. */
export const LOGIN_CODE_MAX_ATTEMPTS = 5;
export const LOGIN_RESEND_DELAY_SECONDS = 60;
export const LOGIN_RESEND_TICK_MS = 1000;

export const LOGIN_REQUEST_OTP_ERROR_TOAST_TITLE = "Не вдалося надіслати код";
export const LOGIN_VERIFY_OTP_ERROR_TOAST_TITLE = "Не вдалося увійти";
/**
 * The backend answers every rejected code with a 400, so only this message tells a mistyped code
 * apart from an expired or blocked one.
 */
export const LOGIN_INVALID_CODE_API_MESSAGE = "Неправильний OTP-код";

export const LOGIN_SOCIAL_ERROR_TOAST_TITLE = "Не вдалося увійти";
export const LOGIN_SOCIAL_PROVIDER_ERROR_MESSAGE =
  "Сервіс входу не відповів. Спробуйте ще раз або отримайте код на email.";

export const LOGIN_SOCIAL_POPUP_FEATURES = "popup,width=500,height=640";

export const LOGIN_GOOGLE_AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
export const LOGIN_GOOGLE_POPUP_NAME = "ocean-google-sign-in";
/** `id_token` straight from the authorization endpoint: the backend only needs a verified ID token. */
export const LOGIN_GOOGLE_RESPONSE_TYPE = "id_token";
export const LOGIN_GOOGLE_SCOPE = "openid email profile";
export const LOGIN_GOOGLE_PROMPT = "select_account";
/** What Google puts in `error` when the visitor declines access. */
export const LOGIN_GOOGLE_CANCEL_ERROR = "access_denied";

export const LOGIN_APPLE_SDK_URL =
  "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/uk_UA/appleid.auth.js";
export const LOGIN_APPLE_SCOPE = "name email";
/** Must be listed as a Return URL on the Apple Services ID, together with the shop's domain. */
export const LOGIN_APPLE_REDIRECT_PATH = "/login";
/** Errors Apple JS rejects with when the visitor closes the window or cancels. */
export const LOGIN_APPLE_CANCEL_ERRORS = ["popup_closed_by_user", "user_cancelled_authorize"];
