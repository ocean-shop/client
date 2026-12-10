import { ProductLandingFaq } from "./components/product-landing-faq/product-landing-faq";
import { ProductLandingFeatures } from "./components/product-landing-features/product-landing-features";
import { ProductLandingHero } from "./components/product-landing-hero/product-landing-hero";
import { ProductLandingHighlight } from "./components/product-landing-highlight/product-landing-highlight";
import { ProductLandingSpecs } from "./components/product-landing-specs/product-landing-specs";
import {
  PRODUCT_LANDING_BLOCK_CLASS_NAME,
  PRODUCT_LANDING_BLOCK_WIDTH_CLASS_NAMES,
  PRODUCT_LANDING_CLASS_NAME,
  PRODUCT_LANDING_PANEL_CLASS_NAME,
  PRODUCT_LANDING_TITLE,
  PRODUCT_LANDING_TITLE_CLASS_NAME,
  PRODUCT_LANDING_TITLE_ID,
} from "./constants/product-landing.constants";
import { buildProductLandingBlocksHelper } from "./helpers/build-product-landing-blocks";
import { getProductLandingSectionsHelper } from "./helpers/get-product-landing-sections";
import type { ProductLandingBlock, ProductLandingProps } from "./types/product-landing.types";

/**
 * The AI-written story of the product: one panel of numbered sections under the product grid
 * (after the reviews) and above related products. Renders nothing when there is no landing.
 */
export const ProductLanding = ({ product }: ProductLandingProps) => {
  const blocks = buildProductLandingBlocksHelper(getProductLandingSectionsHelper(product));

  if (blocks.length === 0) return null;

  const renderBlockContent = ({ section, number, mediaSide, width }: ProductLandingBlock) => {
    switch (section.type) {
      case "hero":
        return (
          <ProductLandingHero
            section={section}
            number={number}
            mediaSide={mediaSide}
            productName={product.name}
          />
        );
      case "features":
        return <ProductLandingFeatures section={section} number={number} />;
      case "highlight":
        return (
          <ProductLandingHighlight
            section={section}
            number={number}
            mediaSide={mediaSide}
            productName={product.name}
          />
        );
      case "specs":
        return (
          <ProductLandingSpecs section={section} number={number} isHalfWidth={width !== "full"} />
        );
      case "faq":
        return <ProductLandingFaq section={section} number={number} />;
    }
  };

  return (
    <section aria-labelledby={PRODUCT_LANDING_TITLE_ID} className={PRODUCT_LANDING_CLASS_NAME}>
      <h2 id={PRODUCT_LANDING_TITLE_ID} className={PRODUCT_LANDING_TITLE_CLASS_NAME}>
        {PRODUCT_LANDING_TITLE}
      </h2>

      <div className={PRODUCT_LANDING_PANEL_CLASS_NAME}>
        {blocks.map((block) => (
          <div
            key={block.section.type}
            className={`${PRODUCT_LANDING_BLOCK_CLASS_NAME} ${PRODUCT_LANDING_BLOCK_WIDTH_CLASS_NAMES[block.width]}`}
          >
            {renderBlockContent(block)}
          </div>
        ))}
      </div>
    </section>
  );
};
