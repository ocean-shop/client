import type { CartTotals } from "@/app/shared/cart/types/cart.types";
import { CHECKOUT_COD_PAYMENT } from "../constants/checkout.constants";
import type {
  CheckoutCoupon,
  CheckoutDelivery,
  CheckoutPaymentMethod,
  CheckoutTotals,
} from "../types/checkout.types";
import { getCheckoutCarrierHelper } from "./get-checkout-carrier";
import { getCheckoutDeliveryMethodHelper } from "./get-checkout-delivery-method";
import { roundCheckoutAmountHelper } from "./round-checkout-amount";

export const calculateCheckoutTotalsHelper = (
  cartTotals: CartTotals,
  delivery: CheckoutDelivery,
  payment: CheckoutPaymentMethod,
  coupon: CheckoutCoupon | null
): CheckoutTotals => {
  const carrier = getCheckoutCarrierHelper(delivery.carrier);
  const shipping = getCheckoutDeliveryMethodHelper(carrier, delivery.method)?.price ?? 0;
  // The backend never discounts more than the goods cost; clamped again in case the cart changed.
  const couponDiscount = Math.min(coupon?.discount ?? 0, cartTotals.total);
  const goods = roundCheckoutAmountHelper(cartTotals.total - couponDiscount);
  // The carrier takes its cut of everything it collects, delivery included.
  const codFee =
    payment === CHECKOUT_COD_PAYMENT
      ? Math.round(carrier.codFee.fixed + ((goods + shipping) * carrier.codFee.percent) / 100)
      : 0;

  return { couponDiscount, shipping, codFee, total: goods + shipping + codFee };
};
