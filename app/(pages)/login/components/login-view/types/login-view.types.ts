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

/** What a provider's window ended with; `cancelled` means the visitor closed it or said no. */
export type LoginSocialOutcome =
  | { status: "success"; idToken: string; fullName: string | null }
  | { status: "cancelled" }
  | { status: "failed" };

export type LoginSocialRequestParams = {
  clientId: string;
  nonce: string;
};

export type LoginGoogleRequestParams = LoginSocialRequestParams & {
  /** Aborted when the visitor retries or goes back, so the old attempt stops listening. */
  signal: AbortSignal;
};

/** The part of Sign in with Apple JS this page uses. */
export type LoginAppleIdSdk = {
  auth: {
    init: (config: {
      clientId: string;
      scope: string;
      redirectURI: string;
      state: string;
      nonce: string;
      usePopup: boolean;
    }) => void;
    signIn: () => Promise<LoginAppleSignInResponse>;
  };
};

export type LoginAppleSignInResponse = {
  authorization?: { id_token?: string };
  /** Sent on the first sign-in only. */
  user?: { name?: { firstName?: string; lastName?: string } };
};

export type LoginAppleWindow = Window & { AppleID?: LoginAppleIdSdk };

export type LoginGoogleAuthUrlParams = LoginSocialRequestParams & {
  /** Echoed back by Google so the form ignores replies meant for an earlier attempt. */
  state: string;
};
