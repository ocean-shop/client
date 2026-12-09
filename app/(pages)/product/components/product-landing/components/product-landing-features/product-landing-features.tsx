import { IconTile } from "@/app/ui/icon-tile/icon-tile";
import {
  PRODUCT_LANDING_SECTION_CLASS_NAME,
  PRODUCT_LANDING_SECTION_HEADER_CLASS_NAME,
  PRODUCT_LANDING_SECTION_TITLE_CLASS_NAME,
} from "../../constants/product-landing.constants";
import { ProductLandingEyebrow } from "../product-landing-eyebrow/product-landing-eyebrow";
import {
  PRODUCT_LANDING_FEATURE_CLASS_NAME,
  PRODUCT_LANDING_FEATURE_FALLBACK_ICON,
  PRODUCT_LANDING_FEATURE_ICONS,
  PRODUCT_LANDING_FEATURE_TEXT_CLASS_NAME,
  PRODUCT_LANDING_FEATURE_TITLE_CLASS_NAME,
  PRODUCT_LANDING_FEATURES_COLUMNS_CLASS_NAMES,
  PRODUCT_LANDING_FEATURES_DEFAULT_COLUMNS_CLASS_NAME,
  PRODUCT_LANDING_FEATURES_GRID_CLASS_NAME,
} from "./constants/product-landing-features.constants";
import type { ProductLandingFeaturesProps } from "./types/product-landing-features.types";

/** Key benefits as a grid of icon, title and a line of text. */
export const ProductLandingFeatures = ({ section, number }: ProductLandingFeaturesProps) => {
  const columnsClassName =
    PRODUCT_LANDING_FEATURES_COLUMNS_CLASS_NAMES[section.items.length] ??
    PRODUCT_LANDING_FEATURES_DEFAULT_COLUMNS_CLASS_NAME;

  return (
    <div className={PRODUCT_LANDING_SECTION_CLASS_NAME}>
      <div className={PRODUCT_LANDING_SECTION_HEADER_CLASS_NAME}>
        <ProductLandingEyebrow number={number} type={section.type} />
        <h3 className={PRODUCT_LANDING_SECTION_TITLE_CLASS_NAME}>{section.title}</h3>
      </div>

      <ul className={`${PRODUCT_LANDING_FEATURES_GRID_CLASS_NAME} ${columnsClassName}`}>
        {section.items.map((item) => (
          <li key={item.title} className={PRODUCT_LANDING_FEATURE_CLASS_NAME}>
            <IconTile
              name={
                PRODUCT_LANDING_FEATURE_ICONS[item.icon] ?? PRODUCT_LANDING_FEATURE_FALLBACK_ICON
              }
              size="lg"
            />
            <h4 className={PRODUCT_LANDING_FEATURE_TITLE_CLASS_NAME}>{item.title}</h4>
            {item.text && <p className={PRODUCT_LANDING_FEATURE_TEXT_CLASS_NAME}>{item.text}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
};
