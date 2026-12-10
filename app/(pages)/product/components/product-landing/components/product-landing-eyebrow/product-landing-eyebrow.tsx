import {
  PRODUCT_LANDING_EYEBROW_CLASS_NAME,
  PRODUCT_LANDING_EYEBROW_LABELS,
  PRODUCT_LANDING_EYEBROW_NUMBER_CLASS_NAME,
  PRODUCT_LANDING_EYEBROW_RULE_CLASS_NAME,
} from "./constants/product-landing-eyebrow.constants";
import type { ProductLandingEyebrowProps } from "./types/product-landing-eyebrow.types";

/** "01 — Головне": the numbered label every landing section opens with, for a shared rhythm. */
export const ProductLandingEyebrow = ({ number, type }: ProductLandingEyebrowProps) => {
  return (
    <p className={PRODUCT_LANDING_EYEBROW_CLASS_NAME}>
      <span className={PRODUCT_LANDING_EYEBROW_NUMBER_CLASS_NAME}>{number}</span>
      <span aria-hidden className={PRODUCT_LANDING_EYEBROW_RULE_CLASS_NAME} />
      {PRODUCT_LANDING_EYEBROW_LABELS[type]}
    </p>
  );
};
