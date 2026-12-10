import type {
  ProductLandingHighlightSection,
  ProductLandingMediaSide,
} from "../../../types/product-landing.types";

export type ProductLandingHighlightProps = {
  section: ProductLandingHighlightSection;
  number: string;
  mediaSide: ProductLandingMediaSide;
  productName: string;
};
