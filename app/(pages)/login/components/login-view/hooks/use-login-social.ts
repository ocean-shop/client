"use client";

import { useEffect, useRef, useState } from "react";
import { toastStore } from "@/app/core/providers/toast-provider/toast-store";
import { startSocialSignInAction } from "@/app/shared/auth/actions/start-social-sign-in";
import { AUTH_SOCIAL_PROVIDERS } from "@/app/shared/auth/constants/auth.constants";
import type { SocialAuthProvider } from "@/app/shared/auth/types/auth.types";
import {
  LOGIN_SOCIAL_ERROR_TOAST_TITLE,
  LOGIN_SOCIAL_PROVIDER_ERROR_MESSAGE,
} from "../constants/login-view.constants";
import { initFacebookSdkHelper } from "../helpers/init-facebook-sdk";
import { requestFacebookAccessTokenHelper } from "../helpers/request-facebook-access-token";
import { requestGoogleIdTokenHelper } from "../helpers/request-google-id-token";
import { signInWithSocialHelper } from "../helpers/sign-in-with-social";
import type { LoginSocialOutcome, UseLoginSocialParams } from "../types/login-view.types";

/**
 * Google and Facebook sign-in. Both providers' popups have to open synchronously inside the click,
 * so whatever they need is prepared ahead of time: Google's nonce is fetched on mount (and again
 * after a failed attempt, since each attempt uses it up), and Facebook's SDK is initialised once
 * its script is ready. Each button stays disabled until its provider is ready.
 */
export const useLoginSocial = ({ clientIds, onSignedIn }: UseLoginSocialParams) => {
  const providers = AUTH_SOCIAL_PROVIDERS.filter((provider) => clientIds[provider]);
  const hasGoogle = Boolean(clientIds.google);
  const [nonce, setNonce] = useState<string | null>(null);
  const [isFacebookReady, setIsFacebookReady] = useState(false);
  const [provider, setProvider] = useState<SocialAuthProvider | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const attemptRef = useRef<AbortController | null>(null);

  const readinessByProvider: Record<SocialAuthProvider, boolean> = {
    google: nonce !== null,
    facebook: isFacebookReady,
  };
  const readyProviders = providers.filter((item) => readinessByProvider[item]);

  useEffect(() => {
    if (!hasGoogle) return;

    let isCancelled = false;

    startSocialSignInAction().then(
      (value) => {
        if (!isCancelled) setNonce(value);
      },
      () => undefined
    );

    return () => {
      isCancelled = true;
    };
  }, [hasGoogle]);

  const renewNonce = async () => {
    setNonce(null);

    try {
      setNonce(await startSocialSignInAction());
    } catch {
      // The Google button stays disabled; reloading the page starts over.
    }
  };

  const handleFacebookSdkReady = () => {
    if (clientIds.facebook) setIsFacebookReady(initFacebookSdkHelper(clientIds.facebook));
  };

  const finishAttempt = async (selected: SocialAuthProvider, outcome: LoginSocialOutcome) => {
    if (outcome.status !== "success") {
      if (outcome.status === "failed") {
        toastStore.error(LOGIN_SOCIAL_ERROR_TOAST_TITLE, LOGIN_SOCIAL_PROVIDER_ERROR_MESSAGE);
      }

      setProvider(null);
      return;
    }

    setIsSigningIn(true);

    const isSignedIn = await signInWithSocialHelper({ provider: selected, token: outcome.token });

    // On success the spinner stays up until the redirect replaces the page.
    if (isSignedIn) {
      onSignedIn();
      return;
    }

    setIsSigningIn(false);
    setProvider(null);

    if (selected === "google") await renewNonce();
  };

  const handleSocialSelect = (selected: SocialAuthProvider) => {
    const clientId = clientIds[selected];

    if (!clientId || !readinessByProvider[selected] || isSigningIn) return;

    attemptRef.current?.abort();
    const attempt = new AbortController();
    attemptRef.current = attempt;
    setProvider(selected);

    const request =
      selected === "google" && nonce
        ? requestGoogleIdTokenHelper({ clientId, nonce, signal: attempt.signal })
        : requestFacebookAccessTokenHelper({ signal: attempt.signal });

    void request.then((outcome) => {
      if (!attempt.signal.aborted) void finishAttempt(selected, outcome);
    });
  };

  const handleSocialRetry = () => {
    if (provider) handleSocialSelect(provider);
  };

  const handleSocialBack = () => {
    if (isSigningIn) return;

    attemptRef.current?.abort();
    setProvider(null);
  };

  return {
    socialProviders: providers,
    readySocialProviders: readyProviders,
    socialProvider: provider,
    isSocialSigningIn: isSigningIn,
    handleFacebookSdkReady,
    handleSocialSelect,
    handleSocialRetry,
    handleSocialBack,
  };
};
