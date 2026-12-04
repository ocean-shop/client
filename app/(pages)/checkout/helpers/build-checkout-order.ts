import type { CreateOrderInput } from "@/app/shared/orders/types/orders.types";
import {
  CHECKOUT_NAME_WORD_SEPARATOR_PATTERN,
  CHECKOUT_ORDER_EMAIL_MAX_LENGTH,
  CHECKOUT_ORDER_NAME_MAX_LENGTH,
  CHECKOUT_ORDER_PAYMENT_METHODS,
  CHECKOUT_ORDER_SHIPPING_MAX_LENGTH,
  CHECKOUT_ORDER_SHIPPING_SEPARATOR,
} from "../constants/checkout.constants";
import type { CheckoutOrderDraft } from "../types/checkout.types";
import { buildCheckoutOrderItemsHelper } from "./build-checkout-order-items";
import { formatCheckoutDeliveryAddressHelper } from "./format-checkout-delivery-address";
import { normalizeCheckoutPhoneHelper } from "./normalize-checkout-phone";

const trimName = (value: string | undefined) => {
  return value ? value.slice(0, CHECKOUT_ORDER_NAME_MAX_LENGTH) : undefined;
};

/** The ПІБ field reads "Прізвище Ім’я По батькові", the order Ukrainian forms use. */
const splitName = (name: string) => {
  const [lastName, firstName, ...middleNames] = name
    .trim()
    .split(CHECKOUT_NAME_WORD_SEPARATOR_PATTERN);

  return {
    lastName: trimName(lastName),
    firstName: trimName(firstName),
    middleName: trimName(middleNames.join(" ")),
  };
};

/**
 * Expects a draft that already passed `validateCheckoutFormHelper`. Carries no amounts: the
 * backend prices the cart and applies the promo code itself.
 */
export const buildCheckoutOrderHelper = ({
  contact,
  delivery,
  payment,
  items,
  coupon,
}: CheckoutOrderDraft): CreateOrderInput => {
  const { title, address } = formatCheckoutDeliveryAddressHelper(delivery);

  return {
    ...splitName(contact.name),
    email: contact.email.trim().slice(0, CHECKOUT_ORDER_EMAIL_MAX_LENGTH),
    phoneNumber: normalizeCheckoutPhoneHelper(contact.phone) ?? undefined,
    shippingNumber: `${title}${CHECKOUT_ORDER_SHIPPING_SEPARATOR}${address}`.slice(
      0,
      CHECKOUT_ORDER_SHIPPING_MAX_LENGTH
    ),
    shippingMethod: delivery.carrier,
    paymentMethod: CHECKOUT_ORDER_PAYMENT_METHODS[payment],
    items: buildCheckoutOrderItemsHelper(items),
    ...(coupon && { couponCode: coupon.code }),
  };
};
