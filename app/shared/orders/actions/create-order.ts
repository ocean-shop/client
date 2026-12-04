"use server";

import { API_JSON_HEADERS } from "@/app/core/api/constants/api.constants";
import { readApiActionFailure } from "@/app/core/api/helpers/read-api-action-failure";
import { authFetch } from "@/app/shared/auth/helpers/auth-fetch";
import { getShopSettings } from "@/app/shared/shop-settings/api/get-shop-settings";
import {
  ORDERS_CLIENT_API_URL,
  ORDERS_INVALID_INPUT_FAILURE,
  ORDERS_UNAVAILABLE_FAILURE,
} from "../constants/orders.constants";
import { buildOrderQuoteRequestHelper } from "../helpers/build-order-quote-request";
import { isOrderInputEnabledHelper } from "../helpers/is-order-input-enabled";
import type {
  CreateOrderInput,
  CreateOrderRequest,
  CreateOrderResult,
  Order,
} from "../types/orders.types";

/**
 * Places the order. Runs as an action because `API_BASE_URL` and `SHOP_ID` are server-only. The
 * backend prices the cart and applies the promo code itself, and ties the order to the user of the
 * bearer token, so a signed-in buyer's order shows up in their cabinet. A payment or carrier the
 * shop has switched off is refused with a 400. Never throws.
 */
export const createOrderAction = async (input: CreateOrderInput): Promise<CreateOrderResult> => {
  if (!input || typeof input !== "object") return ORDERS_INVALID_INPUT_FAILURE;

  const { features } = await getShopSettings();

  if (!isOrderInputEnabledHelper(input, features)) return ORDERS_INVALID_INPUT_FAILURE;

  const build = buildOrderQuoteRequestHelper(input, features);

  if (!build.ok) return { ...ORDERS_INVALID_INPUT_FAILURE, message: build.message };

  const body: CreateOrderRequest = {
    ...build.request,
    shippingNumber: input.shippingNumber,
    firstName: input.firstName,
    lastName: input.lastName,
    middleName: input.middleName,
    email: input.email,
    paymentMethod: input.paymentMethod,
    shippingMethod: input.shippingMethod,
  };

  try {
    const response = await authFetch(ORDERS_CLIENT_API_URL, {
      method: "POST",
      headers: API_JSON_HEADERS,
      body: JSON.stringify(body),
    });

    if (!response.ok) return readApiActionFailure(response);

    return { ok: true, order: (await response.json()) as Order };
  } catch {
    return ORDERS_UNAVAILABLE_FAILURE;
  }
};
