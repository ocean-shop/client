import { PRODUCT_BUY_BOX_ID } from "../../../../constants/product.constants";
import { ProductCartActions } from "./components/product-cart-actions/product-cart-actions";
import { ProductDelivery } from "./components/product-delivery/product-delivery";
import { ProductDescription } from "./components/product-description/product-description";
import { ProductHeading } from "./components/product-heading/product-heading";
import { ProductPrice } from "./components/product-price/product-price";
import { ProductReviews } from "./components/product-reviews/product-reviews";
import { ProductTags } from "./components/product-tags/product-tags";
import { ProductVariations } from "./components/product-variations/product-variations";
import { PRODUCT_INFO_BUY_BOX_CLASS_NAME } from "./constants/product-info.constants";
import type { ProductInfoProps } from "./types/product-info.types";

export const ProductInfo = ({
  product,
  offer,
  discountPercent,
  breadcrumbItems,
  reviews,
  onSelectVariation,
}: ProductInfoProps) => {
  return (
    <div className="flex flex-col gap-5 lg:gap-[22px]">
      <ProductHeading name={product.name} offer={offer} breadcrumbItems={breadcrumbItems} />

      <ProductPrice offer={offer} discountPercent={discountPercent} />

      {/* Focusable only from script: the landing's call to action brings the buyer back here. */}
      <div id={PRODUCT_BUY_BOX_ID} tabIndex={-1} className={PRODUCT_INFO_BUY_BOX_CLASS_NAME}>
        {product.variations.length > 0 && (
          <ProductVariations
            variations={product.variations}
            selectedVariationId={offer.id}
            onSelect={onSelectVariation}
          />
        )}

        <ProductCartActions product={product} offer={offer} />
      </div>

      <ProductDelivery />

      {product.description && <ProductDescription description={product.description} />}

      <ProductReviews product={product} offer={offer} initialReviews={reviews} />

      {product.tags.length > 0 && <ProductTags tags={product.tags} />}
    </div>
  );
};
