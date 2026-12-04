import type { CartItemInput } from "@/app/shared/cart/types/cart.types";
import type { DeliveryCarrier } from "@/app/shared/delivery/types/delivery.types";
import type { OrderPaymentMethod, OrderStatus } from "@/app/shared/orders/types/orders.types";

export type UserOrderPaymentStatus = "unpaid" | "paid";

/** How a status reads wherever an order is shown. */
export type UserOrderStatusMeta = {
  label: string;
  icon: string;
};

/** One step of the delivery trail; a cancelled order leaves it, so it has no step of its own. */
export type UserOrderStepConfig = {
  status: Exclude<OrderStatus, "cancelled">;
  label: string;
};

/**
 * One order line as the backend lists it; `product` / `variation` are `null` once deleted from the
 * catalog. One order may hold several variations of a product, so lines are keyed by their own id.
 */
export type UserOrderItem = {
  id: string;
  orderId: string;
  productId: string;
  /** Set for a variable product's line; `null` on lines placed before variations were stored. */
  variationId: string | null;
  /** Catalog price at the time of the order, before any promo code. */
  unitPrice: string;
  quantity: number;
  product: {
    id: string;
    name: string;
    sku: string | null;
  } | null;
  variation: {
    id: string;
    name: string | null;
    title: string | null;
    sku: string | null;
  } | null;
};

/** An order as `orders-client/by-user` returns it. Amounts are decimal strings. */
export type UserOrder = {
  id: string;
  orderNumber: string | null;
  /** Free-form destination the checkout saved: "Нова Пошта · Відділення №34: Київ, …". */
  shippingNumber: string;
  firstName: string | null;
  lastName: string | null;
  middleName: string | null;
  email: string | null;
  phoneNumber: string | null;
  subtotalAmount: string;
  discountAmount: string;
  totalAmount: string;
  /** The promo code applied to the order; its discount is `discountAmount`. */
  couponCode: string | null;
  paymentMethod: OrderPaymentMethod;
  paymentStatus: UserOrderPaymentStatus;
  shippingMethod: DeliveryCarrier;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  items: UserOrderItem[];
};

export type UserOrdersResponse = {
  items: UserOrder[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type UserOrderStepState = "done" | "current" | "upcoming" | "cancelled";

export type UserOrderStepView = {
  label: string;
  state: UserOrderStepState;
  /** Already formatted; `null` when the backend keeps no date for the step. */
  date: string | null;
};

export type UserOrderItemView = {
  id: string;
  name: string;
  /** Title of the ordered variation; `null` for a product without variations. */
  variationLabel: string | null;
  sku: string | null;
  image: string | null;
  href: string | null;
  quantity: number;
  unitPrice: number;
  sum: number;
  /** What "repeat order" puts in the cart; `null` when the product cannot be bought now. */
  cartItem: CartItemInput | null;
};

/** An order prepared on the server for both the list card and the details view. */
export type UserOrderView = {
  id: string;
  number: string;
  status: OrderStatus;
  /** Already formatted, e.g. "12 жовтня 2026 р.". */
  placedAt: string;
  quantity: number;
  items: UserOrderItemView[];
  steps: UserOrderStepView[];
  shipping: {
    carrier: string;
    address: string;
  };
  recipient: {
    name: string | null;
    phone: string | null;
    email: string | null;
  };
  payment: {
    method: string;
    note: string;
  };
  amounts: {
    subtotal: number;
    discount: number;
    /** Set when the discount came from a promo code rather than sale prices. */
    couponCode: string | null;
    /** `0` when the order carries no delivery amount; the carrier's tariff applies then. */
    delivery: number;
    total: number;
  };
};
