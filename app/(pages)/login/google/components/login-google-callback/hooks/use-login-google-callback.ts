"use client";

import { useEffect } from "react";
import { LOGIN_GOOGLE_CHANNEL_NAME } from "../../../../constants/login.constants";
import type { LoginGoogleCallbackMessage } from "../../../../types/login.types";
import {
  LOGIN_GOOGLE_CALLBACK_ERROR_PARAM,
  LOGIN_GOOGLE_CALLBACK_ID_TOKEN_PARAM,
  LOGIN_GOOGLE_CALLBACK_STATE_PARAM,
} from "../constants/login-google-callback.constants";

/**
 * Reads Google's reply from the URL fragment, broadcasts it to the login form on this origin and
 * closes the popup. The form checks `state`, so a reply it did not ask for is ignored.
 */
export const useLoginGoogleCallback = () => {
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const message: LoginGoogleCallbackMessage = {
      state: params.get(LOGIN_GOOGLE_CALLBACK_STATE_PARAM),
      idToken: params.get(LOGIN_GOOGLE_CALLBACK_ID_TOKEN_PARAM),
      error: params.get(LOGIN_GOOGLE_CALLBACK_ERROR_PARAM),
    };

    // Keeps the token out of the history entry in case the window stays open.
    window.history.replaceState(null, "", window.location.pathname);

    if (!message.state) return;

    const channel = new BroadcastChannel(LOGIN_GOOGLE_CHANNEL_NAME);

    channel.postMessage(message);
    channel.close();
    window.close();
  }, []);
};
