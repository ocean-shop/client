import {
  PRODUCT_LANDING_SECTION_CLASS_NAME,
  PRODUCT_LANDING_SECTION_HEADER_CLASS_NAME,
  PRODUCT_LANDING_SECTION_TITLE_CLASS_NAME,
} from "../../constants/product-landing.constants";
import { ProductLandingEyebrow } from "../product-landing-eyebrow/product-landing-eyebrow";
import {
  PRODUCT_LANDING_SPECS_CLIP_CLASS_NAME,
  PRODUCT_LANDING_SPECS_LABEL_CLASS_NAME,
  PRODUCT_LANDING_SPECS_LIST_CLASS_NAME,
  PRODUCT_LANDING_SPECS_LIST_WIDE_CLASS_NAME,
  PRODUCT_LANDING_SPECS_ROW_CLASS_NAME,
  PRODUCT_LANDING_SPECS_VALUE_CLASS_NAME,
} from "./constants/product-landing-specs.constants";
import type { ProductLandingSpecsProps } from "./types/product-landing-specs.types";

/** Characteristics as label–value rows; two columns of rows when the block has the full width. */
export const ProductLandingSpecs = ({ section, number, isHalfWidth }: ProductLandingSpecsProps) => {
  return (
    <div className={PRODUCT_LANDING_SECTION_CLASS_NAME}>
      <div className={PRODUCT_LANDING_SECTION_HEADER_CLASS_NAME}>
        <ProductLandingEyebrow number={number} type={section.type} />
        <h3 className={PRODUCT_LANDING_SECTION_TITLE_CLASS_NAME}>{section.title}</h3>
      </div>

      <div className={PRODUCT_LANDING_SPECS_CLIP_CLASS_NAME}>
        <dl
          className={`${PRODUCT_LANDING_SPECS_LIST_CLASS_NAME} ${isHalfWidth ? "" : PRODUCT_LANDING_SPECS_LIST_WIDE_CLASS_NAME}`}
        >
          {section.rows.map((row) => (
            <div key={row.label} className={PRODUCT_LANDING_SPECS_ROW_CLASS_NAME}>
              <dt className={PRODUCT_LANDING_SPECS_LABEL_CLASS_NAME}>{row.label}</dt>
              <dd className={PRODUCT_LANDING_SPECS_VALUE_CLASS_NAME}>{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
};
