import type {
  ProductLandingHeroSection,
  ProductLandingMediaSide,
} from "../../../types/product-landing.types";

export type ProductLandingHeroProps = {
  section: ProductLandingHeroSection;
  number: string;
  mediaSide: ProductLandingMediaSide;
  productName: string;
};
