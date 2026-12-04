import type { Order } from "@/app/shared/orders/types/orders.types";
import { CHECKOUT_ORDER_SHORT_ID_LENGTH } from "../constants/checkout.constants";
import type { CheckoutOrderDraft, CheckoutPlacedOrder } from "../types/checkout.types";
import { roundCheckoutAmountHelper } from "./round-checkout-amount";

/**
 * The goods' total and the promo code come from the created order, since the backend priced it;
 * delivery and the cash-on-delivery fee are the storefront's own and come from the draft.
 */
export const buildCheckoutPlacedOrderHelper = (
  order: Order,
  { contact, delivery, payment, items, totals }: CheckoutOrderDraft
): CheckoutPlacedOrder => {
  return {
    id: order.id,
    number: order.orderNumber ?? order.id.slice(0, CHECKOUT_ORDER_SHORT_ID_LENGTH).toUpperCase(),
    email: contact.email.trim(),
    delivery,
    payment,
    items,
    coupon: order.couponCode
      ? { code: order.couponCode, discount: Number(order.discountAmount) }
      : null,
    total: roundCheckoutAmountHelper(Number(order.totalAmount) + totals.shipping + totals.codFee),
    placedAt: order.createdAt,
  };
};
