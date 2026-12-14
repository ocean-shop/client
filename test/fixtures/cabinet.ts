import type { UserShipping } from "@/app/(pages)/cabinet/(pages)/addresses/types/addresses.types";
import type {
  UserOrder,
  UserOrderItem,
} from "@/app/(pages)/cabinet/(pages)/orders/types/orders.types";
import { PRODUCT_ID } from "./products";

export const ORDER_ID = "44444444-4444-4444-8444-444444444444";

export const buildUserOrderItem = (overrides: Partial<UserOrderItem> = {}): UserOrderItem => ({
  id: "line-1",
  orderId: ORDER_ID,
  productId: PRODUCT_ID,
  variationId: null,
  unitPrice: "200.00",
  quantity: 2,
  product: { id: PRODUCT_ID, name: "Морська сіль", sku: "SKU-1" },
  variation: null,
  ...overrides,
});

export const buildUserOrder = (overrides: Partial<UserOrder> = {}): UserOrder => ({
  id: ORDER_ID,
  orderNumber: "1001",
  shippingNumber: "Нова Пошта · Відділення №1: Київ, вул. Хрещатик, 22",
  firstName: "Іван",
  lastName: "Петренко",
  middleName: null,
  email: "user@example.com",
  phoneNumber: "+380501234567",
  subtotalAmount: "400.00",
  discountAmount: "40.00",
  totalAmount: "360.00",
  couponCode: "SALE10",
  paymentMethod: "cod",
  paymentStatus: "unpaid",
  shippingMethod: "nova",
  status: "processing",
  createdAt: "2026-10-12T10:00:00.000Z",
  updatedAt: "2026-10-13T12:30:00.000Z",
  items: [buildUserOrderItem()],
  ...overrides,
});

export const buildUserShipping = (overrides: Partial<UserShipping> = {}): UserShipping => ({
  id: "ship-1",
  userId: "user-1",
  method: "nova",
  address: "Нова Пошта · Відділення №1: Київ, вул. Хрещатик, 22",
  isMain: true,
  createdAt: "2026-10-01T00:00:00.000Z",
  updatedAt: "2026-10-01T00:00:00.000Z",
  ...overrides,
});
