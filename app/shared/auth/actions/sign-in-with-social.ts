"use server";

import { cookies } from "next/headers";
import { API_SHOP_ID } from "@/app/core/api/constants/api.constants";
import {
  AUTH_CLIENT_API_URL,
  AUTH_SOCIAL_EXPIRED_NONCE_FAILURE,
  AUTH_SOCIAL_INVALID_INPUT_FAILURE,
  AUTH_SOCIAL_NONCE_COOKIE,
  AUTH_SOCIAL_PROVIDERS,
  AUTH_SOCIAL_TOKEN_MAX_LENGTH,
} from "../constants/auth.constants";
import { startAuthSessionHelper } from "../helpers/start-auth-session";
import type {
  AuthSessionActionResult,
  FacebookSignInRequest,
  GoogleSignInRequest,
  SocialSignInInput,
} from "../types/auth.types";

/**
 * Trades a Google ID token or a Facebook access token for a session, signing the client up on
 * first use. For Google the nonce comes from the cookie `startSocialSignInAction` set and is used
 * once, so a replayed or foreign token fails the backend's nonce check. Facebook's token carries no
 * nonce; the backend checks it was issued to the shop's app instead.
 */
export const signInWithSocialAction = async (
  input: SocialSignInInput
): Promise<AuthSessionActionResult> => {
  const provider = input?.provider;
  const token = typeof input?.token === "string" ? input.token.trim() : "";

  if (
    !AUTH_SOCIAL_PROVIDERS.includes(provider) ||
    !token ||
    token.length > AUTH_SOCIAL_TOKEN_MAX_LENGTH
  ) {
    return AUTH_SOCIAL_INVALID_INPUT_FAILURE;
  }

  if (provider === "facebook") {
    const body: FacebookSignInRequest = { accessToken: token, shopId: API_SHOP_ID };

    return startAuthSessionHelper(`${AUTH_CLIENT_API_URL}/${provider}`, body);
  }

  const cookieStore = await cookies();
  const nonce = cookieStore.get(AUTH_SOCIAL_NONCE_COOKIE)?.value;

  cookieStore.delete(AUTH_SOCIAL_NONCE_COOKIE);

  if (!nonce) return AUTH_SOCIAL_EXPIRED_NONCE_FAILURE;

  const body: GoogleSignInRequest = { idToken: token, nonce, shopId: API_SHOP_ID };

  return startAuthSessionHelper(`${AUTH_CLIENT_API_URL}/${provider}`, body);
};
