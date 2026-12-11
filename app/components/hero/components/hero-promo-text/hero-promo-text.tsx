import type { HeroPromoTextProps } from "./types/hero-promo-text.types";

/** The offer line with the promo code in bold at its end, when there is one. */
export const HeroPromoText = ({ description, promoCode, className }: HeroPromoTextProps) => {
  return (
    <p className={className}>
      {description}
      {promoCode && (
        <>
          {" "}
          <b className="text-foreground">{promoCode}</b>
        </>
      )}
    </p>
  );
};
