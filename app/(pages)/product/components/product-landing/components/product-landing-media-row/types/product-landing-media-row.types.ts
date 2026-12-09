import type { ProductImage } from "@/app/shared/products/types/products.types";
import type { ProductLandingMediaSide } from "../../../types/product-landing.types";

export type ProductLandingMediaRowProps = {
  image: ProductImage | null;
  productName: string;
  mediaSide: ProductLandingMediaSide;
  children: React.ReactNode;
};
