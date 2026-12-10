import type { ProductAiLandingSpecsSection } from "@/app/shared/products/types/products.types";

export type ProductLandingSpecsProps = {
  section: ProductAiLandingSpecsSection;
  number: string;
  /** Shares the row with the FAQ, so its rows stay in a single column. */
  isHalfWidth: boolean;
};
