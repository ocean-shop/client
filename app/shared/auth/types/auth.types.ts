import type { ApiActionMessageResult, ApiActionResult } from "@/app/core/api/types/api.types";

export type RequestClientOtpRequest = {
  /** Email or Ukrainian phone number in `+380XXXXXXXXX`, `380XXXXXXXXX` or `0XXXXXXXXX` format. */
  login: string;
};

/** What the action sends: the shop picks the code email's copy (the API's defaults without it). */
export type RequestClientOtpPayload = RequestClientOtpRequest & { shopId?: string };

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

/** Identity providers the backend signs in with (`POST /user/auth/client/<provider>`). */
export type SocialAuthProvider = "google" | "facebook";

/** Body of the backend's Google sign-in route. */
export type GoogleSignInRequest = {
  /** ID token (JWT) Google issued to this storefront. */
  idToken: string;
  /** Must equal the token's `nonce` claim. */
  nonce: string;
  shopId: string;
};

/** Body of the backend's Facebook sign-in route; the backend checks the token with Graph API. */
export type FacebookSignInRequest = {
  /** User access token Facebook Login gave this storefront. */
  accessToken: string;
  shopId: string;
};

/** The nonce and `shopId` are added on the server; the browser sends only what the provider gave it. */
export type SocialSignInInput = {
  provider: SocialAuthProvider;
  /** Google's ID token or Facebook's user access token. */
  token: string;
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
