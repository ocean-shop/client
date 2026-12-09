import { PRODUCT_LANDING_SECTION_TITLE_CLASS_NAME } from "../../constants/product-landing.constants";
import { ProductLandingEyebrow } from "../product-landing-eyebrow/product-landing-eyebrow";
import { ProductLandingMediaRow } from "../product-landing-media-row/product-landing-media-row";
import { PRODUCT_LANDING_HIGHLIGHT_BODY_CLASS_NAME } from "./constants/product-landing-highlight.constants";
import type { ProductLandingHighlightProps } from "./types/product-landing-highlight.types";

/** One selling point told as a short story beside a photo. */
export const ProductLandingHighlight = ({
  section,
  number,
  mediaSide,
  productName,
}: ProductLandingHighlightProps) => {
  return (
    <ProductLandingMediaRow image={section.image} productName={productName} mediaSide={mediaSide}>
      <ProductLandingEyebrow number={number} type={section.type} />
      <h3 className={PRODUCT_LANDING_SECTION_TITLE_CLASS_NAME}>{section.title}</h3>
      {/* Plain text from the API; its line breaks are kept as written. */}
      <p className={PRODUCT_LANDING_HIGHLIGHT_BODY_CLASS_NAME}>{section.text}</p>
    </ProductLandingMediaRow>
  );
};
