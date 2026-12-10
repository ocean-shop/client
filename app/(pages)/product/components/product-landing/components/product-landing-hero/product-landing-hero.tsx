import { ProductLandingEyebrow } from "../product-landing-eyebrow/product-landing-eyebrow";
import { ProductLandingMediaRow } from "../product-landing-media-row/product-landing-media-row";
import { ProductLandingHeroCta } from "./components/product-landing-hero-cta/product-landing-hero-cta";
import {
  PRODUCT_LANDING_HERO_SUBTITLE_CLASS_NAME,
  PRODUCT_LANDING_HERO_TITLE_CLASS_NAME,
} from "./constants/product-landing-hero.constants";
import type { ProductLandingHeroProps } from "./types/product-landing-hero.types";

/** Opens the landing: the largest headline, its call to action and a photo. */
export const ProductLandingHero = ({
  section,
  number,
  mediaSide,
  productName,
}: ProductLandingHeroProps) => {
  return (
    <ProductLandingMediaRow image={section.image} productName={productName} mediaSide={mediaSide}>
      <ProductLandingEyebrow number={number} type={section.type} />
      <h3 className={PRODUCT_LANDING_HERO_TITLE_CLASS_NAME}>{section.title}</h3>
      {section.subtitle && (
        <p className={PRODUCT_LANDING_HERO_SUBTITLE_CLASS_NAME}>{section.subtitle}</p>
      )}
      {section.ctaLabel && <ProductLandingHeroCta label={section.ctaLabel} />}
    </ProductLandingMediaRow>
  );
};
