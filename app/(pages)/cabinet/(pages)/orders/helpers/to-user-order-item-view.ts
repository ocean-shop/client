import { buildCartItemHelper } from "@/app/shared/cart/helpers/build-cart-item";
import { buildProductHrefHelper } from "@/app/shared/products/helpers/build-product-href";
import { resolveProductOfferHelper } from "@/app/shared/products/helpers/resolve-product-offer";
import type { ProductDetails } from "@/app/shared/products/types/products.types";
import type { UserOrderItem, UserOrderItemView } from "../types/orders.types";

/**
 * A repeat buys the ordered variation at today's price, or the product's default offer for lines
 * placed before orders kept variations. A variation that has since been removed is not swapped for
 * another one. The line itself keeps the price the user actually paid.
 */
export const toUserOrderItemViewHelper = (
  item: UserOrderItem,
  product: ProductDetails | undefined
): UserOrderItemView => {
  const variationId = item.variationId ?? undefined;
  const offer = product ? resolveProductOfferHelper(product, variationId) : null;
  const isSameOffer = !variationId || offer?.id === variationId;
  const unitPrice = Number(item.unitPrice);

  return {
    id: item.id,
    name: item.product?.name ?? product?.name ?? "",
    variationLabel: item.variation ? (item.variation.title ?? item.variation.name) : null,
    sku: item.variation?.sku ?? item.product?.sku ?? null,
    image: offer?.images[0]?.url ?? null,
    href: product ? buildProductHrefHelper(product.slug) : null,
    quantity: item.quantity,
    unitPrice,
    sum: unitPrice * item.quantity,
    cartItem:
      product && offer?.available && isSameOffer ? buildCartItemHelper(product, offer) : null,
  };
};
