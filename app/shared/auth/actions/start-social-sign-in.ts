"use server";

import { cookies } from "next/headers";
import {
  AUTH_COOKIE_OPTIONS,
  AUTH_SOCIAL_NONCE_COOKIE,
  AUTH_SOCIAL_NONCE_MAX_AGE_SECONDS,
} from "../constants/auth.constants";

/**
 * Starts a Google or Apple sign-in: issues a fresh nonce, keeps it in an httpOnly cookie and hands
 * it to the page to pass to the provider. `signInWithSocialAction` later sends the cookie's copy,
 * not anything the page reports, so only a token requested from this browser is accepted.
 */
export const startSocialSignInAction = async (): Promise<string> => {
  const nonce = crypto.randomUUID();

  (await cookies()).set(AUTH_SOCIAL_NONCE_COOKIE, nonce, {
    ...AUTH_COOKIE_OPTIONS,
    maxAge: AUTH_SOCIAL_NONCE_MAX_AGE_SECONDS,
  });

  return nonce;
};
