import { LOGIN_GOOGLE_CHANNEL_NAME } from "../../../constants/login.constants";
import type { LoginGoogleCallbackMessage } from "../../../types/login.types";
import {
  LOGIN_GOOGLE_CANCEL_ERROR,
  LOGIN_GOOGLE_POPUP_NAME,
  LOGIN_SOCIAL_POPUP_FEATURES,
} from "../constants/login-view.constants";
import type { LoginGoogleRequestParams, LoginSocialOutcome } from "../types/login-view.types";
import { buildGoogleAuthUrlHelper } from "./build-google-auth-url";

/**
 * Opens Google's account picker in a popup and waits for the callback page to broadcast the ID
 * token. Must be called straight from a click so the popup is not blocked. A closed popup cannot
 * be told apart from a cut opener link, so the wait only ends with a reply or with `signal`.
 */
export const requestGoogleIdTokenHelper = ({
  clientId,
  nonce,
  signal,
}: LoginGoogleRequestParams): Promise<LoginSocialOutcome> => {
  const state = crypto.randomUUID();
  const channel = new BroadcastChannel(LOGIN_GOOGLE_CHANNEL_NAME);

  window.open(
    buildGoogleAuthUrlHelper({ clientId, nonce, state }),
    LOGIN_GOOGLE_POPUP_NAME,
    LOGIN_SOCIAL_POPUP_FEATURES
  );

  return new Promise((resolve) => {
    const finish = (outcome: LoginSocialOutcome) => {
      channel.close();
      resolve(outcome);
    };

    signal.addEventListener("abort", () => finish({ status: "cancelled" }), { once: true });

    channel.onmessage = ({ data }: MessageEvent<LoginGoogleCallbackMessage>) => {
      if (data?.state !== state) return;

      if (data.idToken) {
        finish({ status: "success", idToken: data.idToken, fullName: null });
        return;
      }

      finish({ status: data.error === LOGIN_GOOGLE_CANCEL_ERROR ? "cancelled" : "failed" });
    };
  });
};
