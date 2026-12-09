import { ProductLandingImage } from "./components/product-landing-image/product-landing-image";
import {
  PRODUCT_LANDING_MEDIA_ROW_CLASS_NAME,
  PRODUCT_LANDING_MEDIA_ROW_TEXT_CLASS_NAME,
  PRODUCT_LANDING_MEDIA_ROW_TEXT_ONLY_CLASS_NAME,
  PRODUCT_LANDING_MEDIA_SIDE_CLASS_NAMES,
} from "./constants/product-landing-media-row.constants";
import type { ProductLandingMediaRowProps } from "./types/product-landing-media-row.types";

/** Text beside a product photo, shared by the hero and the highlight so both line up alike. */
export const ProductLandingMediaRow = ({
  image,
  productName,
  mediaSide,
  children,
}: ProductLandingMediaRowProps) => {
  if (!image)
    return <div className={PRODUCT_LANDING_MEDIA_ROW_TEXT_ONLY_CLASS_NAME}>{children}</div>;

  return (
    <div className={PRODUCT_LANDING_MEDIA_ROW_CLASS_NAME}>
      <div className={PRODUCT_LANDING_MEDIA_ROW_TEXT_CLASS_NAME}>{children}</div>
      <ProductLandingImage
        image={image}
        productName={productName}
        className={PRODUCT_LANDING_MEDIA_SIDE_CLASS_NAMES[mediaSide]}
      />
    </div>
  );
};
