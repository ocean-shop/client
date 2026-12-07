"use client";

import { AUTH_LOGIN_PAGE_PATH } from "@/app/shared/auth/constants/auth.constants";
import { ButtonLink } from "@/app/ui/button-link/button-link";
import {
  LOGIN_GOOGLE_CALLBACK_CLASS_NAME,
  LOGIN_GOOGLE_CALLBACK_DESCRIPTION,
  LOGIN_GOOGLE_CALLBACK_LINK_LABEL,
  LOGIN_GOOGLE_CALLBACK_TITLE,
} from "./constants/login-google-callback.constants";
import { useLoginGoogleCallback } from "./hooks/use-login-google-callback";

/** Visible only if the browser refuses to close the popup or the page is opened directly. */
export const LoginGoogleCallback = () => {
  useLoginGoogleCallback();

  return (
    <div className={LOGIN_GOOGLE_CALLBACK_CLASS_NAME}>
      <h1 className="text-lg font-semibold text-foreground">{LOGIN_GOOGLE_CALLBACK_TITLE}</h1>
      <p className="text-sm text-muted">{LOGIN_GOOGLE_CALLBACK_DESCRIPTION}</p>
      <ButtonLink href={AUTH_LOGIN_PAGE_PATH} variant="text" size="auto" className="mt-2">
        {LOGIN_GOOGLE_CALLBACK_LINK_LABEL}
      </ButtonLink>
    </div>
  );
};
