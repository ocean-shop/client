import { beforeEach, describe, expect, it, vi } from "vitest";
import { getShopSettings } from "@/app/shared/shop-settings/api/get-shop-settings";
import {
  SHOP_SETTINGS_FALLBACK,
  SHOP_SETTINGS_FALLBACK_FEATURES,
} from "@/app/shared/shop-settings/constants/shop-settings.constants";
import { PRODUCT_ID, VARIATION_ID } from "@/test/fixtures/products";
import { getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { ALL_SHOP_FEATURES } from "@/test/utils/render";
import { createOrderAction } from "./actions/create-order";
import { quoteOrderAction } from "./actions/quote-order";
import {
  ORDERS_COUPON_INVALID_MESSAGE,
  ORDERS_COUPONS_DISABLED_MESSAGE,
  ORDERS_INVALID_INPUT_FAILURE,
  ORDERS_UNAVAILABLE_FAILURE,
} from "./constants/orders.constants";
import { buildOrderQuoteRequestHelper } from "./helpers/build-order-quote-request";
import { isOrderInputEnabledHelper } from "./helpers/is-order-input-enabled";
import { normalizeOrderCouponCodeHelper } from "./helpers/normalize-order-coupon-code";
import type { CreateOrderInput, QuoteOrderInput } from "./types/orders.types";

vi.mock("@/app/shared/shop-settings/api/get-shop-settings", () => ({
  getShopSettings: vi.fn(),
}));

const items = [{ productId: PRODUCT_ID, variationId: VARIATION_ID, quantity: 2 }];

const orderInput: CreateOrderInput = {
  items,
  shippingNumber: "Відділення №1, Київ",
  firstName: "Іван",
  lastName: "Петренко",
  paymentMethod: "cod",
  shippingMethod: "nova",
  phoneNumber: "+380501234567",
};

beforeEach(() => {
  vi.mocked(getShopSettings).mockResolvedValue({
    ...SHOP_SETTINGS_FALLBACK,
    features: ALL_SHOP_FEATURES,
  });
});

describe("normalizeOrderCouponCodeHelper", () => {
  it("trims and upper-cases any input", () => {
    expect(normalizeOrderCouponCodeHelper(" summer10 ")).toBe("SUMMER10");
    expect(normalizeOrderCouponCodeHelper(undefined)).toBe("");
  });
});

describe("buildOrderQuoteRequestHelper", () => {
  const build = (input: unknown, features = ALL_SHOP_FEATURES) =>
    buildOrderQuoteRequestHelper(input as QuoteOrderInput, features);

  it("builds a request with the shop, coupon and phone", () => {
    expect(build({ items, couponCode: "summer10", phoneNumber: "+380501234567" })).toEqual({
      ok: true,
      request: {
        shopId: "shop-test",
        items,
        couponCode: "SUMMER10",
        phoneNumber: "+380501234567",
      },
    });
    expect(build({ items: [{ productId: PRODUCT_ID, quantity: 1 }] })).toEqual({
      ok: true,
      request: { shopId: "shop-test", items: [{ productId: PRODUCT_ID, quantity: 1 }] },
    });
  });

  it("rejects malformed carts and phones without a message", () => {
    const invalid = [
      null,
      { items: [] },
      { items: "x" },
      { items: Array.from({ length: 101 }, () => items[0]) },
      { items: [null] },
      { items: [{ productId: "nope", quantity: 1 }] },
      { items: [{ productId: PRODUCT_ID, quantity: 0 }] },
      { items: [{ productId: PRODUCT_ID, quantity: 1000 }] },
      { items: [{ productId: PRODUCT_ID, variationId: "bad", quantity: 1 }] },
      { items, phoneNumber: "0501234567" },
    ];

    invalid.forEach((input) => expect(build(input)).toEqual({ ok: false, message: null }));
  });

  it("explains refused coupons", () => {
    expect(build({ items, couponCode: "A" })).toEqual({
      ok: false,
      message: ORDERS_COUPON_INVALID_MESSAGE,
    });
    expect(build({ items, couponCode: "SUMMER" }, SHOP_SETTINGS_FALLBACK_FEATURES)).toEqual({
      ok: false,
      message: ORDERS_COUPONS_DISABLED_MESSAGE,
    });
  });
});

describe("isOrderInputEnabledHelper", () => {
  it("checks the payment method and carrier against the shop flags", () => {
    expect(isOrderInputEnabledHelper(orderInput, SHOP_SETTINGS_FALLBACK_FEATURES)).toBe(true);
    expect(
      isOrderInputEnabledHelper(
        { ...orderInput, paymentMethod: "card" },
        SHOP_SETTINGS_FALLBACK_FEATURES
      )
    ).toBe(false);
    expect(
      isOrderInputEnabledHelper(
        { ...orderInput, shippingMethod: "ukr" },
        SHOP_SETTINGS_FALLBACK_FEATURES
      )
    ).toBe(false);
    expect(
      isOrderInputEnabledHelper(
        { ...orderInput, paymentMethod: "card", shippingMethod: "ukr" },
        ALL_SHOP_FEATURES
      )
    ).toBe(true);
  });
});

describe("quoteOrderAction", () => {
  it("prices the cart", async () => {
    const quote = {
      items: [],
      subtotalAmount: 10,
      discountAmount: 0,
      totalAmount: 10,
      coupon: null,
    };
    const fetchMock = mockFetch(jsonResponse(quote));

    await expect(quoteOrderAction({ items })).resolves.toEqual({ ok: true, quote });
    expect(getFetchCall(fetchMock).url).toBe("https://api.test/orders-client/quote");
  });

  it("reports refusals, invalid input and an unreachable API", async () => {
    mockFetch(jsonResponse({ message: "Купон вичерпано" }, { status: 400 }));
    await expect(quoteOrderAction({ items, couponCode: "SUMMER" })).resolves.toEqual({
      ok: false,
      status: 400,
      message: "Купон вичерпано",
    });

    await expect(quoteOrderAction({ items, couponCode: "!" })).resolves.toEqual({
      ...ORDERS_INVALID_INPUT_FAILURE,
      message: ORDERS_COUPON_INVALID_MESSAGE,
    });

    mockFetch(new Error("offline"));
    await expect(quoteOrderAction({ items })).resolves.toBe(ORDERS_UNAVAILABLE_FAILURE);
  });
});

describe("createOrderAction", () => {
  it("places the order with the delivery and contact details", async () => {
    const order = { id: "o1", orderNumber: "1001" };
    const fetchMock = mockFetch(jsonResponse(order));

    await expect(createOrderAction(orderInput)).resolves.toEqual({ ok: true, order });
    expect(JSON.parse(String(getFetchCall(fetchMock).init.body))).toMatchObject({
      shopId: "shop-test",
      shippingNumber: orderInput.shippingNumber,
      paymentMethod: "cod",
      shippingMethod: "nova",
    });
  });

  it("refuses malformed or disabled orders", async () => {
    vi.mocked(getShopSettings).mockResolvedValue(SHOP_SETTINGS_FALLBACK);

    await expect(createOrderAction(null as unknown as CreateOrderInput)).resolves.toBe(
      ORDERS_INVALID_INPUT_FAILURE
    );
    await expect(createOrderAction({ ...orderInput, paymentMethod: "card" })).resolves.toBe(
      ORDERS_INVALID_INPUT_FAILURE
    );
    await expect(createOrderAction({ ...orderInput, couponCode: "SUMMER" })).resolves.toEqual({
      ...ORDERS_INVALID_INPUT_FAILURE,
      message: ORDERS_COUPONS_DISABLED_MESSAGE,
    });
  });

  it("reports backend failures and an unreachable API", async () => {
    mockFetch(jsonResponse({ message: "Товар закінчився" }, { status: 409 }));
    await expect(createOrderAction(orderInput)).resolves.toMatchObject({
      ok: false,
      status: 409,
    });

    mockFetch(new Error("offline"));
    await expect(createOrderAction(orderInput)).resolves.toBe(ORDERS_UNAVAILABLE_FAILURE);
  });
});
