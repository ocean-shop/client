"use client";

import { Button } from "@/app/ui/button/button";
import { MaterialIcon } from "@/app/ui/material-icon/material-icon";
import { PRODUCT_BUY_BOX_ID } from "../../../../../../constants/product.constants";
import {
  PRODUCT_LANDING_HERO_CTA_CLASS_NAME,
  PRODUCT_LANDING_HERO_CTA_ICON,
  PRODUCT_LANDING_HERO_CTA_ICON_CLASS_NAME,
  PRODUCT_LANDING_HERO_CTA_REDUCED_MOTION_QUERY,
} from "./constants/product-landing-hero-cta.constants";
import type { ProductLandingHeroCtaProps } from "./types/product-landing-hero-cta.types";

/**
 * The AI call to action carries no link, and buying may need a variation picked first, so it
 * brings the buyer back to the buy box rather than adding to the cart by itself.
 */
export const ProductLandingHeroCta = ({ label }: ProductLandingHeroCtaProps) => {
  const handleClick = () => {
    const buyBox = document.getElementById(PRODUCT_BUY_BOX_ID);

    if (!buyBox) return;

    const isReducedMotion = window.matchMedia(
      PRODUCT_LANDING_HERO_CTA_REDUCED_MOTION_QUERY
    ).matches;

    buyBox.scrollIntoView({ behavior: isReducedMotion ? "auto" : "smooth", block: "center" });
    buyBox.focus({ preventScroll: true });
  };

  return (
    <Button size="lg" onClick={handleClick} className={PRODUCT_LANDING_HERO_CTA_CLASS_NAME}>
      <MaterialIcon
        name={PRODUCT_LANDING_HERO_CTA_ICON}
        className={PRODUCT_LANDING_HERO_CTA_ICON_CLASS_NAME}
      />
      {label}
    </Button>
  );
};
