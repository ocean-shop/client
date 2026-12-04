import type { ApiActionMessageFailure } from "@/app/core/api/types/api.types";
import type { OrderPaymentMethod } from "../types/orders.types";

export const ORDERS_CLIENT_API_URL = `${process.env.API_BASE_URL}/orders-client`;
export const ORDERS_CLIENT_QUOTE_API_URL = `${ORDERS_CLIENT_API_URL}/quote`;

/** Apple Pay / Google Pay settle as card, which is open only while automatic payments are on. */
export const ORDERS_AUTOMATIC_PAYMENT_METHOD: OrderPaymentMethod = "card";

/** A malformed order, or one asking for a payment or carrier the shop has switched off. */
export const ORDERS_INVALID_INPUT_FAILURE: ApiActionMessageFailure = {
  ok: false,
  status: 400,
  message: null,
};

/** The backend was unreachable or answered with something that is not an order. */
export const ORDERS_UNAVAILABLE_FAILURE: ApiActionMessageFailure = {
  ok: false,
  status: 503,
  message: null,
};

/** Mirrors the backend's `ORDER_ITEMS_MAX` and `ORDER_ITEM_QUANTITY_MAX`. */
export const ORDERS_ITEMS_MAX = 100;
export const ORDERS_ITEM_QUANTITY_MAX = 999;

/** Mirrors the backend's `COUPON_CODE_REGEX`, checked after upper-casing. */
export const ORDERS_COUPON_CODE_PATTERN = /^[A-Z0-9_-]{3,50}$/;
export const ORDERS_COUPON_CODE_MAX_LENGTH = 50;

export const ORDERS_UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The backend wants `+380XXXXXXXXX`. */
export const ORDERS_PHONE_PATTERN = /^\+380\d{9}$/;

/** A code the backend would reject anyway, so the action answers without asking it. */
export const ORDERS_COUPON_INVALID_MESSAGE = "Промокод не знайдено";
export const ORDERS_COUPONS_DISABLED_MESSAGE = "Промокоди зараз не приймаються";
