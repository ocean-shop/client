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

export const LOGIN_FACEBOOK_SDK_URL = "https://connect.facebook.net/uk_UA/sdk.js";
/** Same Graph API version the backend pins, so both sides see the same token behaviour. */
export const LOGIN_FACEBOOK_GRAPH_VERSION = "v24.0";
export const LOGIN_FACEBOOK_SCOPE = "public_profile,email";
/**
 * Asks again for a permission the visitor declined before: without the email the backend cannot
 * create the account.
 */
export const LOGIN_FACEBOOK_AUTH_TYPE = "rerequest";
/** `FB.login` reports this status once the visitor has granted access. */
export const LOGIN_FACEBOOK_CONNECTED_STATUS = "connected";
