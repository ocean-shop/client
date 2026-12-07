"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { favoritesStore } from "@/app/shared/favorites/favorites-store";
import { useShopFeatures } from "@/app/shared/shop-settings/hooks/use-shop-features";
import { getLoginIdentifierKindHelper } from "../../../helpers/get-login-identifier-kind";
import { getLoginIdentifierModeHelper } from "../../../helpers/get-login-identifier-mode";
import { normalizeLoginIdentifierHelper } from "../../../helpers/normalize-login-identifier";
import type {
  LoginIdentifierKind,
  LoginSocialClientIds,
  LoginStep,
} from "../../../types/login.types";
import { LOGIN_IDENTIFIER_ERRORS } from "../constants/login-view.constants";
import { requestLoginOtpHelper } from "../helpers/request-login-otp";
import { useLoginCode } from "./use-login-code";
import { useLoginResendCountdown } from "./use-login-resend-countdown";
import { useLoginSocial } from "./use-login-social";

/**
 * Walks the visitor from the email or phone to the one-time code, or through Google or Facebook, and
 * on to `redirectTo`.
 */
export const useLoginView = (redirectTo: string, socialClientIds: LoginSocialClientIds) => {
  const router = useRouter();
  const identifierMode = getLoginIdentifierModeHelper(useShopFeatures());
  const [step, setStep] = useState<LoginStep>("identifier");
  const [identifier, setIdentifier] = useState("");
  const [identifierKind, setIdentifierKind] = useState<LoginIdentifierKind>("email");
  const [identifierError, setIdentifierError] = useState<string | null>(null);
  const [isRequesting, setIsRequesting] = useState(false);
  const { secondsLeft, restartCountdown } = useLoginResendCountdown(step === "code");

  const handleSignedIn = () => {
    favoritesStore.reset();
    router.replace(redirectTo);
  };

  const { resetCode, ...codeState } = useLoginCode({
    login: identifier,
    onVerified: handleSignedIn,
  });
  const socialState = useLoginSocial({ clientIds: socialClientIds, onSignedIn: handleSignedIn });

  const requestOtp = async (login: string) => {
    setIsRequesting(true);
    const isSent = await requestLoginOtpHelper(login);
    setIsRequesting(false);

    if (isSent) {
      resetCode();
      restartCountdown();
    }

    return isSent;
  };

  const handleIdentifierChange = (value: string) => {
    setIdentifier(value);
    setIdentifierError(null);
  };

  const handleIdentifierSubmit = async () => {
    if (isRequesting) return;

    const kind = getLoginIdentifierKindHelper(identifier, identifierMode);

    if (!kind) {
      setIdentifierError(LOGIN_IDENTIFIER_ERRORS[identifierMode]);
      return;
    }

    const login = normalizeLoginIdentifierHelper(identifier, kind);

    if (!(await requestOtp(login))) return;

    setIdentifier(login);
    setIdentifierKind(kind);
    setStep("code");
  };

  const handleResend = async () => {
    if (!isRequesting) await requestOtp(identifier);
  };

  const handleBack = () => setStep("identifier");

  return {
    ...codeState,
    ...socialState,
    step,
    identifier,
    identifierKind,
    identifierError,
    isRequesting,
    secondsLeft,
    handleIdentifierChange,
    handleIdentifierSubmit,
    handleResend,
    handleBack,
  };
};
