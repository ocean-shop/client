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
import { requestAppleIdTokenHelper } from "../helpers/request-apple-id-token";
import { requestGoogleIdTokenHelper } from "../helpers/request-google-id-token";
import { signInWithSocialHelper } from "../helpers/sign-in-with-social";
import type { LoginSocialOutcome, UseLoginSocialParams } from "../types/login-view.types";

/**
 * Google and Apple sign-in. The nonce is fetched ahead of time because the provider's popup has to
 * open synchronously inside the click, before any request could finish. It is used up by every
 * sign-in attempt, so a new one is fetched after a failure.
 */
export const useLoginSocial = ({ clientIds, onSignedIn }: UseLoginSocialParams) => {
  const providers = AUTH_SOCIAL_PROVIDERS.filter((provider) => clientIds[provider]);
  const hasProviders = providers.length > 0;
  const [nonce, setNonce] = useState<string | null>(null);
  const [provider, setProvider] = useState<SocialAuthProvider | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const attemptRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!hasProviders) return;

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
  }, [hasProviders]);

  const renewNonce = async () => {
    setNonce(null);

    try {
      setNonce(await startSocialSignInAction());
    } catch {
      // The buttons stay disabled; reloading the page starts over.
    }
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

    const isSignedIn = await signInWithSocialHelper({
      provider: selected,
      idToken: outcome.idToken,
      fullName: outcome.fullName,
    });

    // On success the spinner stays up until the redirect replaces the page.
    if (isSignedIn) {
      onSignedIn();
      return;
    }

    setIsSigningIn(false);
    setProvider(null);
    await renewNonce();
  };

  const handleSocialSelect = (selected: SocialAuthProvider) => {
    const clientId = clientIds[selected];

    if (!clientId || !nonce || isSigningIn) return;

    attemptRef.current?.abort();
    const attempt = new AbortController();
    attemptRef.current = attempt;
    setProvider(selected);

    const request =
      selected === "google"
        ? requestGoogleIdTokenHelper({ clientId, nonce, signal: attempt.signal })
        : requestAppleIdTokenHelper({ clientId, nonce });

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
    isSocialReady: nonce !== null,
    socialProvider: provider,
    isSocialSigningIn: isSigningIn,
    handleSocialSelect,
    handleSocialRetry,
    handleSocialBack,
  };
};
