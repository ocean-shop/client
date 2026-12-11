import type { DesktopHeroBenefit } from "../components/desktop-hero/components/desktop-hero-benefits/types/desktop-hero-benefits.types";

/** Editable copy of the home hero, shared by its mobile and desktop layouts. */
export type HeroContent = {
  eyebrow: string;
  /** "до 31 грудня", or empty when no sale end is set or it has passed. */
  saleEndsLabel: string;
  headingLines: string[];
  description: string;
  /** Empty when the banner runs without a promo code. */
  promoCode: string;
  ctaLabel: string;
  imageUrl: string;
  mobileImageUrl: string;
  imageAlt: string;
  benefits: DesktopHeroBenefit[];
};

export type HeroLayoutProps = {
  content: HeroContent;
};
