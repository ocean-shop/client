import Image from "next/image";
import {
  PRODUCT_LANDING_IMAGE_CLASS_NAME,
  PRODUCT_LANDING_IMAGE_FRAME_CLASS_NAME,
  PRODUCT_LANDING_IMAGE_SIZES,
} from "./constants/product-landing-image.constants";
import type { ProductLandingImageProps } from "./types/product-landing-image.types";

/** One of the product's own photos on the landing's tinted backdrop. */
export const ProductLandingImage = ({
  image,
  productName,
  className,
}: ProductLandingImageProps) => {
  return (
    <div className={`${PRODUCT_LANDING_IMAGE_FRAME_CLASS_NAME} ${className ?? ""}`}>
      <Image
        src={image.url}
        alt={image.alt || productName}
        fill
        sizes={PRODUCT_LANDING_IMAGE_SIZES}
        className={PRODUCT_LANDING_IMAGE_CLASS_NAME}
      />
    </div>
  );
};
