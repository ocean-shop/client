"use server";

import { cookies } from "next/headers";
import { API_SHOP_ID } from "@/app/core/api/constants/api.constants";
import {
  AUTH_CLIENT_API_URL,
  AUTH_SOCIAL_EXPIRED_NONCE_FAILURE,
  AUTH_SOCIAL_ID_TOKEN_MAX_LENGTH,
  AUTH_SOCIAL_INVALID_INPUT_FAILURE,
  AUTH_SOCIAL_NONCE_COOKIE,
  AUTH_SOCIAL_PROVIDERS,
} from "../constants/auth.constants";
import { normalizeSocialFullNameHelper } from "../helpers/normalize-social-full-name";
import { startAuthSessionHelper } from "../helpers/start-auth-session";
import type {
  AuthSessionActionResult,
  SocialSignInInput,
  SocialSignInRequest,
} from "../types/auth.types";

/**
 * Trades a Google or Apple ID token for a session, signing the client up on first use. The nonce
 * comes from the cookie `startSocialSignInAction` set and is used once, so a replayed or foreign
 * token fails the backend's nonce check.
 */
export const signInWithSocialAction = async (
  input: SocialSignInInput
): Promise<AuthSessionActionResult> => {
  const provider = input?.provider;
  const idToken = typeof input?.idToken === "string" ? input.idToken.trim() : "";

  if (
    !AUTH_SOCIAL_PROVIDERS.includes(provider) ||
    !idToken ||
    idToken.length > AUTH_SOCIAL_ID_TOKEN_MAX_LENGTH
  ) {
    return AUTH_SOCIAL_INVALID_INPUT_FAILURE;
  }

  const cookieStore = await cookies();
  const nonce = cookieStore.get(AUTH_SOCIAL_NONCE_COOKIE)?.value;

  cookieStore.delete(AUTH_SOCIAL_NONCE_COOKIE);

  if (!nonce) return AUTH_SOCIAL_EXPIRED_NONCE_FAILURE;

  const fullName = provider === "apple" ? normalizeSocialFullNameHelper(input.fullName) : undefined;
  const body: SocialSignInRequest = { idToken, nonce, shopId: API_SHOP_ID, fullName };

  return startAuthSessionHelper(`${AUTH_CLIENT_API_URL}/${provider}`, body);
};
