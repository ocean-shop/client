import type { CheckoutCouponControl } from "@/app/(pages)/checkout/types/checkout.types";

export type CheckoutSummaryCouponProps = {
  coupon: CheckoutCouponControl;
  /** Locked while the order is being placed. */
  isDisabled: boolean;
};
