import type { LoginSocialClientIds } from "../../../types/login.types";

export type LoginViewProps = {
  /** Same-site path to open once the code is accepted. */
  redirectTo: string;
  socialClientIds: LoginSocialClientIds;
};

/** `failed` covers everything already reported in a toast: expired, blocked or unreachable. */
export type LoginCodeVerifyOutcome = "verified" | "invalid" | "failed";

export type UseLoginCodeParams = {
  login: string;
  onVerified: () => void;
};

export type UseLoginSocialParams = {
  clientIds: LoginSocialClientIds;
  onSignedIn: () => void;
};

/**
 * What a provider's window ended with; `token` is Google's ID token or Facebook's access token.
 * `cancelled` means the visitor closed the window or said no.
 */
export type LoginSocialOutcome =
  { status: "success"; token: string } | { status: "cancelled" } | { status: "failed" };

export type LoginGoogleRequestParams = {
  clientId: string;
  nonce: string;
  /** Aborted when the visitor retries or goes back, so the old attempt stops listening. */
  signal: AbortSignal;
};

export type LoginFacebookRequestParams = {
  /** Aborted when the visitor retries or goes back, so the old attempt is ignored. */
  signal: AbortSignal;
};

export type LoginFacebookLoginResponse = {
  status?: string;
  authResponse?: { accessToken?: string } | null;
};

/** The part of the Facebook JS SDK this page uses. */
export type LoginFacebookSdk = {
  init: (config: { appId: string; version: string; cookie: boolean; xfbml: boolean }) => void;
  login: (
    callback: (response: LoginFacebookLoginResponse) => void,
    options: { scope: string; auth_type: string }
  ) => void;
};

export type LoginFacebookWindow = Window & { FB?: LoginFacebookSdk };

export type LoginGoogleAuthUrlParams = Omit<LoginGoogleRequestParams, "signal"> & {
  /** Echoed back by Google so the form ignores replies meant for an earlier attempt. */
  state: string;
};
