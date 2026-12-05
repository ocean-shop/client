import {
  LOGIN_APPLE_CANCEL_ERRORS,
  LOGIN_APPLE_REDIRECT_PATH,
  LOGIN_APPLE_SCOPE,
} from "../constants/login-view.constants";
import type {
  LoginAppleWindow,
  LoginSocialOutcome,
  LoginSocialRequestParams,
} from "../types/login-view.types";

const isAppleCancelError = (error: unknown) => {
  const code = (error as { error?: unknown } | null)?.error;

  return typeof code === "string" && LOGIN_APPLE_CANCEL_ERRORS.includes(code);
};

/**
 * Runs Sign in with Apple JS in a popup. The SDK opens the window synchronously inside `signIn`,
 * so this must be called straight from a click. Apple gives the name only on the first sign-in.
 */
export const requestAppleIdTokenHelper = async ({
  clientId,
  nonce,
}: LoginSocialRequestParams): Promise<LoginSocialOutcome> => {
  const sdk = (window as LoginAppleWindow).AppleID;

  if (!sdk) return { status: "failed" };

  try {
    sdk.auth.init({
      clientId,
      scope: LOGIN_APPLE_SCOPE,
      redirectURI: `${window.location.origin}${LOGIN_APPLE_REDIRECT_PATH}`,
      state: crypto.randomUUID(),
      nonce,
      usePopup: true,
    });

    const { authorization, user } = await sdk.auth.signIn();
    const idToken = authorization?.id_token;

    if (!idToken) return { status: "failed" };

    const fullName = [user?.name?.firstName, user?.name?.lastName].filter(Boolean).join(" ");

    return { status: "success", idToken, fullName: fullName || null };
  } catch (error) {
    return { status: isAppleCancelError(error) ? "cancelled" : "failed" };
  }
};
