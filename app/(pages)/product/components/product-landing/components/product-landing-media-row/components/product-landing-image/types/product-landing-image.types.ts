import type { ProductImage } from "@/app/shared/products/types/products.types";

export type ProductLandingImageProps = {
  image: ProductImage;
  /** Stands in for the alt text when the photo has none. */
  productName: string;
  className?: string;
};
