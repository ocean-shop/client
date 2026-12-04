"use server";

import { API_JSON_HEADERS } from "@/app/core/api/constants/api.constants";
import { readApiActionFailure } from "@/app/core/api/helpers/read-api-action-failure";
import { authFetch } from "@/app/shared/auth/helpers/auth-fetch";
import { getShopSettings } from "@/app/shared/shop-settings/api/get-shop-settings";
import {
  ORDERS_CLIENT_QUOTE_API_URL,
  ORDERS_INVALID_INPUT_FAILURE,
  ORDERS_UNAVAILABLE_FAILURE,
} from "../constants/orders.constants";
import { buildOrderQuoteRequestHelper } from "../helpers/build-order-quote-request";
import type { OrderQuote, QuoteOrderInput, QuoteOrderResult } from "../types/orders.types";

/**
 * Prices the cart at today's catalog prices and checks a promo code without using it up. Sends
 * the session's bearer token when there is one, so a coupon limited per customer is counted for
 * the signed-in user. Never throws: a refused code comes back as `{ ok: false, message }`.
 */
export const quoteOrderAction = async (input: QuoteOrderInput): Promise<QuoteOrderResult> => {
  const { features } = await getShopSettings();
  const build = buildOrderQuoteRequestHelper(input, features);

  if (!build.ok) return { ...ORDERS_INVALID_INPUT_FAILURE, message: build.message };

  try {
    const response = await authFetch(ORDERS_CLIENT_QUOTE_API_URL, {
      method: "POST",
      headers: API_JSON_HEADERS,
      body: JSON.stringify(build.request),
    });

    if (!response.ok) return readApiActionFailure(response);

    return { ok: true, quote: (await response.json()) as OrderQuote };
  } catch {
    return ORDERS_UNAVAILABLE_FAILURE;
  }
};
