import type { CartItem } from "@/app/shared/cart/types/cart.types";
import type { OrderItemRequest } from "@/app/shared/orders/types/orders.types";

/**
 * One order line per cart line. A cart line's `id` is its variation's id for a variable product
 * and the product's own id otherwise, so only a differing id is sent as `variationId`. No price is
 * sent: the backend prices every line from the catalog.
 */
export const buildCheckoutOrderItemsHelper = (items: CartItem[]): OrderItemRequest[] => {
  return items.map(({ id, productId, quantity }) => ({
    productId,
    ...(id !== productId && { variationId: id }),
    quantity,
  }));
};
