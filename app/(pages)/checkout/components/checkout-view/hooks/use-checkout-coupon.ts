"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getApiActionErrorMessage } from "@/app/core/api/helpers/get-api-action-error-message";
import type { CartItem } from "@/app/shared/cart/types/cart.types";
import { quoteOrderAction } from "@/app/shared/orders/actions/quote-order";
import { normalizeOrderCouponCodeHelper } from "@/app/shared/orders/helpers/normalize-order-coupon-code";
import { useShopFeatures } from "@/app/shared/shop-settings/hooks/use-shop-features";
import { buildCheckoutOrderItemsHelper } from "../../../helpers/build-checkout-order-items";
import { normalizeCheckoutPhoneHelper } from "../../../helpers/normalize-checkout-phone";
import type { CheckoutCouponControl } from "../../../types/checkout.types";
import {
  CHECKOUT_COUPON_QUERY_KEY,
  CHECKOUT_COUPON_STALE_TIME_MS,
} from "../constants/checkout-view.constants";

/**
 * The promo code field. Once applied, the code is quoted by the backend again whenever the cart or
 * the phone changes, since a minimum order amount, sale items and per-customer limits all depend on
 * them; a code that stops qualifying turns back into an error. `applied` is `null` while coupons
 * are off for the shop.
 */
export const useCheckoutCoupon = (items: CartItem[], phone: string): CheckoutCouponControl => {
  const { isCouponsEnabled } = useShopFeatures();
  const [code, setCode] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);

  const orderItems = buildCheckoutOrderItemsHelper(items);
  // A guest's per-customer limit is counted by phone, so it is sent once it is complete.
  const phoneNumber = normalizeCheckoutPhoneHelper(phone);
  const isEnabled = isCouponsEnabled && Boolean(appliedCode) && orderItems.length > 0;

  const { data, isFetching, isPlaceholderData } = useQuery({
    queryKey: [CHECKOUT_COUPON_QUERY_KEY, appliedCode, orderItems, phoneNumber],
    queryFn: () =>
      quoteOrderAction({
        items: orderItems,
        couponCode: appliedCode ?? undefined,
        phoneNumber: phoneNumber ?? undefined,
      }),
    enabled: isEnabled,
    // Keeps the last discount on screen while a changed cart is re-quoted.
    placeholderData: keepPreviousData,
    staleTime: CHECKOUT_COUPON_STALE_TIME_MS,
    retry: false,
  });

  const result = isEnabled ? data : undefined;
  const isPending = isEnabled && (isFetching || !data);
  // A placeholder may still hold an earlier code's quote, which must not pass for this one.
  const coupon = result?.ok ? result.quote.coupon : null;

  const handleCodeChange = (nextCode: string) => {
    setCode(nextCode);
    // Editing a refused code clears its error until the next attempt.
    if (result && !result.ok) setAppliedCode(null);
  };

  const handleApply = () => {
    const normalized = normalizeOrderCouponCodeHelper(code);

    if (!normalized || isPending) return;

    setCode(normalized);
    setAppliedCode(normalized);
  };

  const handleRemove = () => {
    setCode("");
    setAppliedCode(null);
  };

  return {
    code,
    applied:
      result?.ok && coupon?.code === appliedCode
        ? { code: coupon.code, discount: result.quote.discountAmount }
        : null,
    // A refusal kept as placeholder belongs to the previous attempt, so it waits for the new one.
    error: result && !result.ok && !isPlaceholderData ? getApiActionErrorMessage(result) : null,
    isPending,
    onCodeChange: handleCodeChange,
    onApply: handleApply,
    onRemove: handleRemove,
  };
};
