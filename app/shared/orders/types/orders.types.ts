import type { ApiActionMessageResult } from "@/app/core/api/types/api.types";
import type { DeliveryCarrier } from "@/app/shared/delivery/types/delivery.types";

/** Mirrors the backend's `paymentMethod` enum. */
export type OrderPaymentMethod = "card" | "cod" | "manual";

/** Mirrors the backend's order `status` enum. */
export type OrderStatus = "pending" | "processing" | "shipped" | "cancelled";

/** Mirrors the backend's coupon `type` enum. */
export type OrderCouponType = "percentage" | "fixed";

/** A cart line. No price is sent: the backend prices every line from the catalog. */
export type OrderItemRequest = {
  productId: string;
  /** Required for variable products; the backend rejects their lines without one. */
  variationId?: string;
  quantity: number;
};

/** Body of `POST orders-client/quote`: a cart to price, optionally with a promo code. */
export type QuoteOrderRequest = {
  shopId: string;
  items: OrderItemRequest[];
  couponCode?: string;
  /** Lets a guest use a coupon limited per customer, who is otherwise recognised by the session. */
  phoneNumber?: string;
};

/**
 * Body of `POST orders-client`. Amounts, the user and the statuses are not accepted: the backend
 * prices the cart, takes the user from the bearer token and starts the order as pending.
 */
export type CreateOrderRequest = QuoteOrderRequest & {
  /** Free-form delivery destination: carrier, branch or street, and city. */
  shippingNumber: string;
  firstName?: string;
  lastName?: string;
  middleName?: string;
  email?: string;
  paymentMethod: OrderPaymentMethod;
  shippingMethod: DeliveryCarrier;
};

/** `shopId` is server-only configuration, so the actions fill it in. */
export type QuoteOrderInput = Omit<QuoteOrderRequest, "shopId">;
export type CreateOrderInput = Omit<CreateOrderRequest, "shopId">;

export type OrderQuoteItem = {
  productId: string;
  variationId: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
};

export type OrderQuoteCoupon = {
  code: string;
  type: OrderCouponType;
  /** Percent for `percentage`, hryvnias for `fixed`. */
  value: number;
};

/**
 * What `orders-client/quote` answers. Amounts are hryvnias at today's catalog prices; the subtotal
 * is the sum of actual prices and the discount is the coupon's alone. Delivery is not included.
 */
export type OrderQuote = {
  items: OrderQuoteItem[];
  subtotalAmount: number;
  discountAmount: number;
  totalAmount: number;
  coupon: OrderQuoteCoupon | null;
};

/** The created order; amounts are decimal strings and exclude delivery. */
export type Order = {
  id: string;
  orderNumber: string | null;
  subtotalAmount: string;
  discountAmount: string;
  totalAmount: string;
  couponCode: string | null;
  createdAt: string;
};

/** A request checked and ready to send, or the reason it cannot be (`null`: malformed input). */
export type OrderQuoteRequestBuild =
  { ok: true; request: QuoteOrderRequest } | { ok: false; message: string | null };

/** Failures carry the backend's message, e.g. why a coupon was refused or a product is gone. */
export type QuoteOrderResult = ApiActionMessageResult<{ quote: OrderQuote }>;
export type CreateOrderResult = ApiActionMessageResult<{ order: Order }>;
