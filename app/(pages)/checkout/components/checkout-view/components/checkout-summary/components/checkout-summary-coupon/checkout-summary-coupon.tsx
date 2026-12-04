import { ORDERS_COUPON_CODE_MAX_LENGTH } from "@/app/shared/orders/constants/orders.constants";
import { useShopFeatures } from "@/app/shared/shop-settings/hooks/use-shop-features";
import { Button } from "@/app/ui/button/button";
import { FORM_FIELD_INVALID_CLASS_NAME } from "@/app/ui/form-field/constants/form-field.constants";
import { Input } from "@/app/ui/input/input";
import { MaterialIcon } from "@/app/ui/material-icon/material-icon";
import {
  CHECKOUT_SUMMARY_COUPON_APPLIED_LABEL,
  CHECKOUT_SUMMARY_COUPON_APPLY_LABEL,
  CHECKOUT_SUMMARY_COUPON_APPLYING_LABEL,
  CHECKOUT_SUMMARY_COUPON_ERROR_ID,
  CHECKOUT_SUMMARY_COUPON_ICON,
  CHECKOUT_SUMMARY_COUPON_INPUT_CLASS_NAME,
  CHECKOUT_SUMMARY_COUPON_LABEL,
  CHECKOUT_SUMMARY_COUPON_PLACEHOLDER,
  CHECKOUT_SUMMARY_COUPON_REMOVE_LABEL,
} from "./constants/checkout-summary-coupon.constants";
import type { CheckoutSummaryCouponProps } from "./types/checkout-summary-coupon.types";

/** The promo code field, or the applied code with a way to remove it. Hidden while coupons are off. */
export const CheckoutSummaryCoupon = ({ coupon, isDisabled }: CheckoutSummaryCouponProps) => {
  const { isCouponsEnabled } = useShopFeatures();

  if (!isCouponsEnabled) return null;

  if (coupon.applied) {
    return (
      <div className="flex items-center gap-2.5 rounded-xl bg-accent-soft px-3.5 py-2.5">
        <MaterialIcon name={CHECKOUT_SUMMARY_COUPON_ICON} className="text-lg text-accent" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-[13.5px] font-semibold text-foreground">
            {coupon.applied.code}
          </span>
          <span className="text-[12px] text-muted">{CHECKOUT_SUMMARY_COUPON_APPLIED_LABEL}</span>
        </span>
        <Button
          variant="ghost"
          size="icon"
          onClick={coupon.onRemove}
          disabled={isDisabled || coupon.isPending}
          aria-label={CHECKOUT_SUMMARY_COUPON_REMOVE_LABEL}
          className="h-8 w-8 hover:text-foreground"
        >
          <MaterialIcon name="close" className="text-lg" />
        </Button>
      </div>
    );
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    coupon.onApply();
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-1.5">
      <div className="flex gap-2">
        <Input
          value={coupon.code}
          onChange={(event) => coupon.onCodeChange(event.target.value)}
          placeholder={CHECKOUT_SUMMARY_COUPON_PLACEHOLDER}
          aria-label={CHECKOUT_SUMMARY_COUPON_LABEL}
          aria-invalid={coupon.error ? true : undefined}
          aria-describedby={coupon.error ? CHECKOUT_SUMMARY_COUPON_ERROR_ID : undefined}
          maxLength={ORDERS_COUPON_CODE_MAX_LENGTH}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          disabled={isDisabled}
          variant="outline"
          size="md"
          className={`${CHECKOUT_SUMMARY_COUPON_INPUT_CLASS_NAME} ${coupon.error ? FORM_FIELD_INVALID_CLASS_NAME : ""}`}
        />
        <Button
          type="submit"
          variant="soft"
          size="md"
          disabled={isDisabled || coupon.isPending || !coupon.code.trim()}
          className="flex-none"
        >
          {coupon.isPending
            ? CHECKOUT_SUMMARY_COUPON_APPLYING_LABEL
            : CHECKOUT_SUMMARY_COUPON_APPLY_LABEL}
        </Button>
      </div>

      {coupon.error && (
        <span
          id={CHECKOUT_SUMMARY_COUPON_ERROR_ID}
          role="alert"
          className="text-[12.5px] text-error-dark"
        >
          {coupon.error}
        </span>
      )}
    </form>
  );
};
