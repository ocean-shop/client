import {
  LOGIN_FACEBOOK_AUTH_TYPE,
  LOGIN_FACEBOOK_CONNECTED_STATUS,
  LOGIN_FACEBOOK_SCOPE,
} from "../constants/login-view.constants";
import type {
  LoginFacebookRequestParams,
  LoginFacebookWindow,
  LoginSocialOutcome,
} from "../types/login-view.types";

/**
 * Runs Facebook Login in a popup. The SDK opens the window synchronously inside `FB.login`, so this
 * must be called straight from a click, after `initFacebookSdkHelper`. Facebook does not say why a
 * login ended without a token, so every such reply counts as the visitor cancelling.
 */
export const requestFacebookAccessTokenHelper = ({
  signal,
}: LoginFacebookRequestParams): Promise<LoginSocialOutcome> => {
  const sdk = (window as LoginFacebookWindow).FB;

  if (!sdk) return Promise.resolve({ status: "failed" });

  return new Promise((resolve) => {
    signal.addEventListener("abort", () => resolve({ status: "cancelled" }), { once: true });

    try {
      // The SDK rejects async callbacks, so this one only settles the promise.
      sdk.login(
        (response) => {
          const token = response?.authResponse?.accessToken;

          resolve(
            response?.status === LOGIN_FACEBOOK_CONNECTED_STATUS && token
              ? { status: "success", token }
              : { status: "cancelled" }
          );
        },
        { scope: LOGIN_FACEBOOK_SCOPE, auth_type: LOGIN_FACEBOOK_AUTH_TYPE }
      );
    } catch {
      resolve({ status: "failed" });
    }
  });
};
