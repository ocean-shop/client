import { LOGIN_GOOGLE_CALLBACK_PATH } from "../../../constants/login.constants";
import {
  LOGIN_GOOGLE_AUTH_URL,
  LOGIN_GOOGLE_PROMPT,
  LOGIN_GOOGLE_RESPONSE_TYPE,
  LOGIN_GOOGLE_SCOPE,
} from "../constants/login-view.constants";
import type { LoginGoogleAuthUrlParams } from "../types/login-view.types";

/** Google's authorization URL that returns an ID token to the callback page in the URL fragment. */
export const buildGoogleAuthUrlHelper = ({
  clientId,
  nonce,
  state,
}: LoginGoogleAuthUrlParams): string => {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${window.location.origin}${LOGIN_GOOGLE_CALLBACK_PATH}`,
    response_type: LOGIN_GOOGLE_RESPONSE_TYPE,
    scope: LOGIN_GOOGLE_SCOPE,
    prompt: LOGIN_GOOGLE_PROMPT,
    nonce,
    state,
  });

  return `${LOGIN_GOOGLE_AUTH_URL}?${params}`;
};
