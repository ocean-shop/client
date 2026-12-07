"use server";

import { API_SHOP_ID } from "@/app/core/api/constants/api.constants";
import { AUTH_CLIENT_API_URL } from "../constants/auth.constants";
import { startAuthSessionHelper } from "../helpers/start-auth-session";
import type {
  VerifyClientOtpInput,
  VerifyClientOtpRequest,
  VerifyClientOtpResult,
} from "../types/auth.types";

/**
 * Exchanges the one-time code for tokens and keeps them in httpOnly cookies on the shop's domain.
 * `SHOP_ID` is server-only, so it is added here to bind the client to this storefront.
 */
export const verifyClientOtpAction = async (
  input: VerifyClientOtpInput
): Promise<VerifyClientOtpResult> => {
  const body: VerifyClientOtpRequest = { ...input, shopId: API_SHOP_ID };

  return startAuthSessionHelper(`${AUTH_CLIENT_API_URL}/verify-otp`, body);
};
