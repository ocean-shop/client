/**
 * Codes are stored upper-cased and compared case-insensitively, so `summer10 ` and `SUMMER10`
 * are one code. Coerces to a string, since server actions receive it as untrusted input.
 */
export const normalizeOrderCouponCodeHelper = (code: unknown): string => {
  return String(code ?? "")
    .trim()
    .toUpperCase();
};
