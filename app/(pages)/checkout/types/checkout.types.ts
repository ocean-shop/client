import type { CartItem } from "@/app/shared/cart/types/cart.types";
import type {
  DeliveryCarrier,
  DeliveryCity,
  DeliveryManualPoint,
  DeliveryMethod,
  DeliveryPoint,
} from "@/app/shared/delivery/types/delivery.types";

export type CheckoutContact = {
  name: string;
  email: string;
  phone: string;
};

export type CheckoutDelivery = {
  city: DeliveryCity;
  carrier: DeliveryCarrier;
  method: DeliveryMethod;
  /** The chosen branch or parcel locker; unused for courier delivery. */
  point: DeliveryPoint | null;
  /** Typed in when the carrier's list cannot be loaded; a chosen `point` takes precedence. */
  manualPoint: DeliveryManualPoint | null;
  street: string;
  apartment: string;
};

export type CheckoutPaymentMethod = "manual" | "wallet" | "cod";

export type CheckoutDeliveryMethodOption = {
  id: DeliveryMethod;
  label: string;
  icon: string;
  price: number;
};

/** Cash on delivery costs a fixed fee plus a share of the amount collected. */
export type CheckoutCodFee = {
  fixed: number;
  percent: number;
};

/** How many days after the order the parcel usually arrives. */
export type CheckoutDeliveryDays = {
  min: number;
  max: number;
};

export type CheckoutCarrierOption = {
  id: DeliveryCarrier;
  label: string;
  note: string;
  methods: CheckoutDeliveryMethodOption[];
  codFee: CheckoutCodFee;
  deliveryDays: CheckoutDeliveryDays;
};

export type CheckoutPaymentOption = {
  id: CheckoutPaymentMethod;
  label: string;
  note: string;
  /** A Material Symbols icon name, or short text such as "0%", depending on `badgeType`. */
  badge: string;
  badgeType: "icon" | "text";
};

export type CheckoutTotals = {
  /** The promo code's discount on the goods, as the backend quoted it. */
  couponDiscount: number;
  shipping: number;
  codFee: number;
  total: number;
};

/** A promo code the backend accepted for the current cart. */
export type CheckoutCoupon = {
  code: string;
  discount: number;
};

/** The promo code field's state and handlers, owned by `useCheckoutCoupon`. */
export type CheckoutCouponControl = {
  /** What the visitor has typed. */
  code: string;
  /** Set once the backend accepts the code; re-quoted whenever the cart or phone changes. */
  applied: CheckoutCoupon | null;
  /** Why the backend refused the code, e.g. it expired or the order is below its minimum. */
  error: string | null;
  isPending: boolean;
  onCodeChange: (code: string) => void;
  onApply: () => void;
  onRemove: () => void;
};

/** Everything the form holds at the moment the order is placed. */
export type CheckoutOrderDraft = {
  contact: CheckoutContact;
  delivery: CheckoutDelivery;
  payment: CheckoutPaymentMethod;
  items: CartItem[];
  coupon: CheckoutCoupon | null;
  totals: CheckoutTotals;
};

export type CheckoutDeliveryAddress = {
  /** Carrier with the branch, parcel locker or courier, e.g. "Нова Пошта · Відділення №34". */
  title: string;
  /** City with the branch's or the courier's street address. */
  address: string;
};

/**
 * What the success page shows. The cart is cleared once the order is placed and orders can only
 * be read back with staff rights, so the page renders this copy kept in browser storage.
 */
export type CheckoutPlacedOrder = {
  id: string;
  number: string;
  email: string;
  delivery: CheckoutDelivery;
  payment: CheckoutPaymentMethod;
  items: CartItem[];
  /** Missing on copies stored before promo codes. */
  coupon?: CheckoutCoupon | null;
  total: number;
  placedAt: string;
};
