import type {
  ProductAiLandingFaqSection,
  ProductAiLandingFeaturesSection,
  ProductAiLandingHeroSection,
  ProductAiLandingHighlightSection,
  ProductAiLandingSpecsSection,
  ProductDetails,
  ProductImage,
} from "@/app/shared/products/types/products.types";

/** A landing section whose `imageIndex` is already resolved to the product's own photo. */
export type ProductLandingImageField = {
  image: ProductImage | null;
};

export type ProductLandingHeroSection = ProductAiLandingHeroSection & ProductLandingImageField;

export type ProductLandingHighlightSection = ProductAiLandingHighlightSection &
  ProductLandingImageField;

export type ProductLandingSection =
  | ProductLandingHeroSection
  | ProductAiLandingFeaturesSection
  | ProductLandingHighlightSection
  | ProductAiLandingSpecsSection
  | ProductAiLandingFaqSection;

export type ProductLandingSectionType = ProductLandingSection["type"];

/** Which side of a photo row the photo takes on wide screens. */
export type ProductLandingMediaSide = "start" | "end";

/** A block spans the panel, or shares a row as its first or second half. */
export type ProductLandingBlockWidth = "full" | "half-start" | "half-end";

/** One row (or half row) of the landing panel. */
export type ProductLandingBlock = {
  section: ProductLandingSection;
  /** Two-digit position shown in the section's eyebrow, e.g. `02`. */
  number: string;
  mediaSide: ProductLandingMediaSide;
  width: ProductLandingBlockWidth;
};

export type ProductLandingProps = {
  product: ProductDetails;
};
