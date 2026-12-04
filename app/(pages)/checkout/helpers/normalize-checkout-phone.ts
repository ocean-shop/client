import {
  CHECKOUT_ORDER_PHONE_DIGITS,
  CHECKOUT_ORDER_PHONE_IGNORED_PATTERN,
  CHECKOUT_ORDER_PHONE_PREFIX,
  CHECKOUT_PHONE_PATTERN,
  CHECKOUT_PHONE_SEPARATORS_PATTERN,
} from "../constants/checkout.constants";

/**
 * The phone as the backend wants it, `+380XXXXXXXXX`, or `null` while the typed number is not a
 * complete Ukrainian mobile number yet.
 */
export const normalizeCheckoutPhoneHelper = (phone: string): string | null => {
  if (!CHECKOUT_PHONE_PATTERN.test(phone.replace(CHECKOUT_PHONE_SEPARATORS_PATTERN, ""))) {
    return null;
  }

  return `${CHECKOUT_ORDER_PHONE_PREFIX}${phone.replace(CHECKOUT_ORDER_PHONE_IGNORED_PATTERN, "").slice(-CHECKOUT_ORDER_PHONE_DIGITS)}`;
};
