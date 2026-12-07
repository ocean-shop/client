import { LOGIN_FACEBOOK_GRAPH_VERSION } from "../constants/login-view.constants";
import type { LoginFacebookWindow } from "../types/login-view.types";

/**
 * Sets the Facebook JS SDK up for the shop's app once its script is ready. Without it `FB.login`
 * would not know which app to ask access for. Returns whether the SDK could be initialised.
 */
export const initFacebookSdkHelper = (appId: string): boolean => {
  const sdk = (window as LoginFacebookWindow).FB;

  if (!sdk) return false;

  sdk.init({ appId, version: LOGIN_FACEBOOK_GRAPH_VERSION, cookie: false, xfbml: false });

  return true;
};
