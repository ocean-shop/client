"use client";

import Script from "next/script";
import { LoginCodeStep } from "./components/login-code-step/login-code-step";
import { LoginIdentifierStep } from "./components/login-identifier-step/login-identifier-step";
import { LoginSocialStep } from "./components/login-social-step/login-social-step";
import {
  LOGIN_FACEBOOK_SDK_URL,
  LOGIN_VIEW_CARD_CLASS_NAME,
} from "./constants/login-view.constants";
import { useLoginView } from "./hooks/use-login-view";
import type { LoginViewProps } from "./types/login-view.types";

export const LoginView = ({ redirectTo, socialClientIds }: LoginViewProps) => {
  const login = useLoginView(redirectTo, socialClientIds);

  const renderStep = () => {
    if (login.socialProvider) {
      return (
        <LoginSocialStep
          provider={login.socialProvider}
          isSigningIn={login.isSocialSigningIn}
          onRetry={login.handleSocialRetry}
          onBack={login.handleSocialBack}
        />
      );
    }

    if (login.step === "identifier") {
      return (
        <LoginIdentifierStep
          value={login.identifier}
          error={login.identifierError}
          isRequesting={login.isRequesting}
          socialProviders={login.socialProviders}
          readySocialProviders={login.readySocialProviders}
          onChange={login.handleIdentifierChange}
          onSubmit={login.handleIdentifierSubmit}
          onSocialSelect={login.handleSocialSelect}
        />
      );
    }

    return (
      <LoginCodeStep
        identifier={login.identifier}
        identifierKind={login.identifierKind}
        code={login.code}
        status={login.codeStatus}
        attemptsLeft={login.attemptsLeft}
        secondsLeft={login.secondsLeft}
        isResending={login.isRequesting}
        isVerifying={login.isVerifying}
        onCodeChange={login.handleCodeChange}
        onConfirm={login.handleCodeConfirm}
        onResend={login.handleResend}
        onBack={login.handleBack}
      />
    );
  };

  return (
    <div className={LOGIN_VIEW_CARD_CLASS_NAME}>
      {socialClientIds.facebook && (
        <Script
          src={LOGIN_FACEBOOK_SDK_URL}
          strategy="afterInteractive"
          onReady={login.handleFacebookSdkReady}
        />
      )}
      {renderStep()}
    </div>
  );
};
