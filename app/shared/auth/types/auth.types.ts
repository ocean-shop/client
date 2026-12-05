import type { ApiActionMessageResult, ApiActionResult } from "@/app/core/api/types/api.types";

export type RequestClientOtpRequest = {
  /** Email or Ukrainian phone number in `+380XXXXXXXXX`, `380XXXXXXXXX` or `0XXXXXXXXX` format. */
  login: string;
};

export type RequestClientOtpResult = ApiActionResult;

export type VerifyClientOtpRequest = RequestClientOtpRequest & {
  /** The four-digit one-time code. */
  code: string;
  /** Shop the client signs in to; the backend binds the client to it. */
  shopId: string;
};

/** `shopId` is server-only configuration, so the action fills it in. */
export type VerifyClientOtpInput = Omit<VerifyClientOtpRequest, "shopId">;

export type AuthUser = {
  id: string;
  email: string | null;
  mobileNumber: string | null;
  role: string | null;
};

/** Claims the backend signs into both tokens; `sub` is the user's id. */
export type AuthTokenPayload = {
  sub: string;
  email: string | null;
  mobileNumber: string | null;
  role?: string | null;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

/**
 * Body of both `verify-otp` and `refresh`. The refresh token comes in the `Set-Cookie` header;
 * only older backends still repeat it here.
 */
export type AuthSessionResponse = Pick<AuthTokens, "accessToken"> & {
  user: AuthUser;
  refreshToken?: string;
};

export type AuthSession = { user: AuthUser; tokens: AuthTokens };

/** `message` is the backend's own explanation, e.g. a wrong or expired code. */
export type AuthSessionActionResult = ApiActionMessageResult<{ user: AuthUser }>;

export type VerifyClientOtpResult = AuthSessionActionResult;

/** Identity providers the backend accepts an ID token from (`POST /user/auth/client/<provider>`). */
export type SocialAuthProvider = "google" | "apple";

/** Body of the backend's Google and Apple sign-in routes; only Apple takes `fullName`. */
export type SocialSignInRequest = {
  /** ID token (JWT) the provider issued to this storefront. */
  idToken: string;
  /** Must equal the token's `nonce` claim. */
  nonce: string;
  shopId: string;
  fullName?: string;
};

/** The nonce and `shopId` are added on the server; the browser sends only what the provider gave it. */
export type SocialSignInInput = {
  provider: SocialAuthProvider;
  idToken: string;
  /** Apple hands the name to the page on the first sign-in only and never puts it in the token. */
  fullName?: string | null;
};

export type AuthCookieOptions = {
  httpOnly: boolean;
  secure: boolean;
  sameSite: "lax";
  path: string;
  maxAge?: number;
};

/** The writable part of both `cookies()` in actions and `NextResponse#cookies` in the proxy. */
export type AuthCookieStore = {
  set(name: string, value: string, options: AuthCookieOptions): unknown;
  delete(name: string): unknown;
};
