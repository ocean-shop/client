import { API_SHOP_ID } from "@/app/core/api/constants/api.constants";
import type { ShopFeatures } from "@/app/shared/shop-settings/types/shop-settings.types";
import {
  ORDERS_COUPON_CODE_PATTERN,
  ORDERS_COUPON_INVALID_MESSAGE,
  ORDERS_COUPONS_DISABLED_MESSAGE,
  ORDERS_ITEM_QUANTITY_MAX,
  ORDERS_ITEMS_MAX,
  ORDERS_PHONE_PATTERN,
  ORDERS_UUID_PATTERN,
} from "../constants/orders.constants";
import type {
  OrderItemRequest,
  OrderQuoteRequestBuild,
  QuoteOrderInput,
} from "../types/orders.types";
import { normalizeOrderCouponCodeHelper } from "./normalize-order-coupon-code";

const isUuid = (value: unknown): value is string => {
  return typeof value === "string" && ORDERS_UUID_PATTERN.test(value);
};

const isQuantity = (value: unknown): value is number => {
  return Number.isInteger(value) && Number(value) >= 1 && Number(value) <= ORDERS_ITEM_QUANTITY_MAX;
};

/** `null` when any line is malformed, so a crafted payload never reaches the backend. */
const buildItems = (items: unknown): OrderItemRequest[] | null => {
  if (!Array.isArray(items) || items.length === 0 || items.length > ORDERS_ITEMS_MAX) return null;

  const lines: OrderItemRequest[] = [];

  for (const item of items as Partial<OrderItemRequest>[]) {
    if (!item || !isUuid(item.productId) || !isQuantity(item.quantity)) return null;
    if (item.variationId !== undefined && !isUuid(item.variationId)) return null;

    lines.push({
      productId: item.productId,
      ...(item.variationId && { variationId: item.variationId }),
      quantity: item.quantity,
    });
  }

  return lines;
};

/**
 * Re-checks the cart, the promo code and the phone a server action received from the client, and
 * adds the shop. A code is refused while the shop has coupons off, since the backend does not
 * check the flag; an empty code means "no coupon". Failures carry a message for the visitor.
 */
export const buildOrderQuoteRequestHelper = (
  input: QuoteOrderInput,
  features: ShopFeatures
): OrderQuoteRequestBuild => {
  if (!input || typeof input !== "object") return { ok: false, message: null };

  const items = buildItems(input.items);

  if (!items) return { ok: false, message: null };

  const couponCode = normalizeOrderCouponCodeHelper(input.couponCode);

  if (couponCode && !features.isCouponsEnabled) {
    return { ok: false, message: ORDERS_COUPONS_DISABLED_MESSAGE };
  }

  if (couponCode && !ORDERS_COUPON_CODE_PATTERN.test(couponCode)) {
    return { ok: false, message: ORDERS_COUPON_INVALID_MESSAGE };
  }

  const phoneNumber = typeof input.phoneNumber === "string" ? input.phoneNumber : "";

  if (phoneNumber && !ORDERS_PHONE_PATTERN.test(phoneNumber)) return { ok: false, message: null };

  return {
    ok: true,
    request: {
      shopId: API_SHOP_ID,
      items,
      ...(couponCode && { couponCode }),
      ...(phoneNumber && { phoneNumber }),
    },
  };
};
