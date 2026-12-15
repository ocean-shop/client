import { beforeEach, describe, expect, it, vi } from "vitest";
import type { UserShipping } from "@/app/(pages)/cabinet/(pages)/addresses/types/addresses.types";
import { getNovaPoshtaWarehouses } from "@/app/shared/delivery/api/get-nova-poshta-warehouses";
import { getUkrposhtaPostOffices } from "@/app/shared/delivery/api/get-ukrposhta-post-offices";
import { searchNovaPoshtaSettlements } from "@/app/shared/delivery/api/search-nova-poshta-settlements";
import { DELIVERY_POPULAR_CITIES } from "@/app/shared/delivery/constants/delivery.constants";
import type { DeliveryCity, DeliveryPoint } from "@/app/shared/delivery/types/delivery.types";
import type { Order } from "@/app/shared/orders/types/orders.types";
import { buildCartItem, PRODUCT_ID, VARIATION_ID } from "@/test/fixtures/products";
import { ALL_SHOP_FEATURES, TEST_AUTH_USER } from "@/test/utils/render";
import {
  CHECKOUT_DEFAULT_DELIVERY,
  CHECKOUT_EMPTY_CONTACT,
  CHECKOUT_PLACED_ORDER_STORAGE_KEY,
  CHECKOUT_VALIDATION_MESSAGES,
} from "./constants/checkout.constants";
import { buildCheckoutContactHelper } from "./helpers/build-checkout-contact";
import { buildCheckoutOrderHelper } from "./helpers/build-checkout-order";
import { buildCheckoutOrderItemsHelper } from "./helpers/build-checkout-order-items";
import { buildCheckoutPlacedOrderHelper } from "./helpers/build-checkout-placed-order";
import { calculateCheckoutTotalsHelper } from "./helpers/calculate-checkout-totals";
import { findCheckoutDeliveryCityHelper } from "./helpers/find-checkout-delivery-city";
import { findCheckoutDeliveryPointHelper } from "./helpers/find-checkout-delivery-point";
import { formatCheckoutDeliveryAddressHelper } from "./helpers/format-checkout-delivery-address";
import { formatCheckoutDeliveryEstimateHelper } from "./helpers/format-checkout-delivery-estimate";
import { formatCheckoutItemMetaHelper } from "./helpers/format-checkout-item-meta";
import { getCheckoutAvailableCarriersHelper } from "./helpers/get-checkout-available-carriers";
import { getCheckoutAvailablePaymentsHelper } from "./helpers/get-checkout-available-payments";
import { getCheckoutCarrierHelper } from "./helpers/get-checkout-carrier";
import { getCheckoutPreferredShippingHelper } from "./helpers/get-checkout-preferred-shipping";
import { normalizeCheckoutPhoneHelper } from "./helpers/normalize-checkout-phone";
import { readCheckoutPlacedOrderHelper } from "./helpers/read-checkout-placed-order";
import { resolveCheckoutDeliveryHelper } from "./helpers/resolve-checkout-delivery";
import { validateCheckoutFormHelper } from "./helpers/validate-checkout-form";
import type { CheckoutDelivery, CheckoutOrderDraft } from "./types/checkout.types";

vi.mock("@/app/shared/delivery/api/search-nova-poshta-settlements", () => ({
  searchNovaPoshtaSettlements: vi.fn(),
}));
vi.mock("@/app/shared/delivery/api/get-nova-poshta-warehouses", () => ({
  getNovaPoshtaWarehouses: vi.fn(),
}));
vi.mock("@/app/shared/delivery/api/get-ukrposhta-post-offices", () => ({
  getUkrposhtaPostOffices: vi.fn(),
}));

const kyiv = DELIVERY_POPULAR_CITIES[0];

const village: DeliveryCity = {
  id: "village-ref",
  name: "Вишневе",
  area: "Київська",
  district: "Бучанський",
  region: "Бучанський р-н, Київська обл.",
};

const branch: DeliveryPoint = {
  id: "point-34",
  title: "Відділення №34",
  address: "вул. Хрещатик, 22",
  meta: "",
};

const buildDelivery = (overrides: Partial<CheckoutDelivery> = {}): CheckoutDelivery => ({
  ...CHECKOUT_DEFAULT_DELIVERY,
  ...overrides,
});

const buildShipping = (overrides: Partial<UserShipping> = {}): UserShipping => ({
  id: "shipping-1",
  userId: TEST_AUTH_USER.id,
  method: "nova",
  address: "Нова Пошта · Відділення №34: Київ, вул. Хрещатик, 22",
  isMain: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  ...overrides,
});

const contact = {
  name: "Шевченко Тарас Григорович",
  email: " t@example.com ",
  phone: "0501234567",
};

const totals = { couponDiscount: 0, shipping: 80, codFee: 0, total: 280 };

const buildDraft = (overrides: Partial<CheckoutOrderDraft> = {}): CheckoutOrderDraft => ({
  contact,
  delivery: buildDelivery({ point: branch }),
  payment: "manual",
  items: [buildCartItem()],
  coupon: null,
  totals,
  ...overrides,
});

beforeEach(() => {
  vi.mocked(searchNovaPoshtaSettlements).mockReset();
  vi.mocked(getNovaPoshtaWarehouses).mockReset();
  vi.mocked(getUkrposhtaPostOffices).mockReset();
});

describe("buildCheckoutContactHelper", () => {
  it("is empty for a guest", () => {
    expect(buildCheckoutContactHelper(null, null)).toBe(CHECKOUT_EMPTY_CONTACT);
  });

  it("prefers the profile's name and phone", () => {
    expect(
      buildCheckoutContactHelper(TEST_AUTH_USER, {
        userId: TEST_AUTH_USER.id,
        fullName: "  Іван Франко ",
        phoneNumber: "+380671112233",
        birthday: null,
      })
    ).toEqual({ name: "Іван Франко", email: TEST_AUTH_USER.email, phone: "+380671112233" });
  });

  it("falls back to the signed-in user's details", () => {
    expect(buildCheckoutContactHelper({ ...TEST_AUTH_USER, email: null }, null)).toEqual({
      name: "",
      email: "",
      phone: TEST_AUTH_USER.mobileNumber,
    });
    expect(buildCheckoutContactHelper({ ...TEST_AUTH_USER, mobileNumber: null }, null).phone).toBe(
      ""
    );
  });
});

describe("buildCheckoutOrderItemsHelper", () => {
  it("sends the variation id only when it differs from the product id", () => {
    expect(
      buildCheckoutOrderItemsHelper([
        buildCartItem({ quantity: 2 }),
        buildCartItem({ id: VARIATION_ID, quantity: 1 }),
      ])
    ).toEqual([
      { productId: PRODUCT_ID, quantity: 2 },
      { productId: PRODUCT_ID, variationId: VARIATION_ID, quantity: 1 },
    ]);
  });
});

describe("normalizeCheckoutPhoneHelper", () => {
  it("normalizes complete numbers to +380", () => {
    expect(normalizeCheckoutPhoneHelper("050 123-45-67")).toBe("+380501234567");
    expect(normalizeCheckoutPhoneHelper("+38 (050) 123 45 67")).toBe("+380501234567");
  });

  it("is null for an incomplete number", () => {
    expect(normalizeCheckoutPhoneHelper("050 12")).toBeNull();
  });
});

describe("buildCheckoutOrderHelper", () => {
  it("splits the name, normalizes contacts and carries the coupon", () => {
    const order = buildCheckoutOrderHelper(
      buildDraft({ payment: "wallet", coupon: { code: "SEA10", discount: 20 } })
    );

    expect(order).toMatchObject({
      lastName: "Шевченко",
      firstName: "Тарас",
      middleName: "Григорович",
      email: "t@example.com",
      phoneNumber: "+380501234567",
      shippingNumber: "Нова Пошта · Відділення №34: Київ, вул. Хрещатик, 22",
      shippingMethod: "nova",
      paymentMethod: "card",
      couponCode: "SEA10",
    });
  });

  it("leaves out missing name parts, a bad phone and no coupon", () => {
    const order = buildCheckoutOrderHelper(
      buildDraft({ contact: { name: "Шевченко", email: "a@b.co", phone: "1" } })
    );

    expect(order.firstName).toBeUndefined();
    expect(order.middleName).toBeUndefined();
    expect(order.phoneNumber).toBeUndefined();
    expect(order).not.toHaveProperty("couponCode");
  });
});

describe("buildCheckoutPlacedOrderHelper", () => {
  const order: Order = {
    id: "abcdef12-3456",
    orderNumber: null,
    subtotalAmount: "200.00",
    discountAmount: "20.00",
    totalAmount: "180.00",
    couponCode: "SEA10",
    createdAt: "2026-10-07T10:00:00.000Z",
  };

  it("adds the storefront's delivery to the backend's total and shortens a missing number", () => {
    const placed = buildCheckoutPlacedOrderHelper(order, buildDraft());

    expect(placed).toMatchObject({
      number: "ABCDEF12",
      email: "t@example.com",
      coupon: { code: "SEA10", discount: 20 },
      total: 260,
      placedAt: order.createdAt,
    });
  });

  it("keeps the order's own number and drops a missing coupon", () => {
    const placed = buildCheckoutPlacedOrderHelper(
      { ...order, orderNumber: "1001", couponCode: null },
      buildDraft()
    );

    expect(placed.number).toBe("1001");
    expect(placed.coupon).toBeNull();
  });
});

describe("calculateCheckoutTotalsHelper", () => {
  const cartTotals = { quantity: 1, subtotal: 250, discount: 50, total: 200 };

  it("adds the method's shipping price", () => {
    expect(calculateCheckoutTotalsHelper(cartTotals, buildDelivery(), "manual", null)).toEqual({
      couponDiscount: 0,
      shipping: 80,
      codFee: 0,
      total: 280,
    });
  });

  it("charges the carrier's fee on cash on delivery and clamps the coupon", () => {
    expect(
      calculateCheckoutTotalsHelper(cartTotals, buildDelivery(), "cod", {
        code: "ALL",
        discount: 500,
      })
    ).toEqual({ couponDiscount: 200, shipping: 80, codFee: 22, total: 102 });
  });

  it("charges nothing for a method the carrier does not offer", () => {
    expect(
      calculateCheckoutTotalsHelper(
        cartTotals,
        buildDelivery({ carrier: "ukr", method: "postomat" }),
        "manual",
        null
      ).shipping
    ).toBe(0);
  });
});

describe("formatCheckoutDeliveryAddressHelper", () => {
  it("names the chosen point", () => {
    expect(formatCheckoutDeliveryAddressHelper(buildDelivery({ point: branch }))).toEqual({
      title: "Нова Пошта · Відділення №34",
      address: "Київ, вул. Хрещатик, 22",
    });
  });

  it("names a point typed in by hand for each carrier", () => {
    expect(
      formatCheckoutDeliveryAddressHelper(
        buildDelivery({ method: "postomat", manualPoint: { city: " Вишневе ", number: " 12 " } })
      )
    ).toEqual({ title: "Нова Пошта · Поштомат №12", address: "Вишневе" });
    expect(
      formatCheckoutDeliveryAddressHelper(
        buildDelivery({ carrier: "ukr", manualPoint: { city: "Вишневе", number: "08132" } })
      ).title
    ).toBe("Укрпошта · Відділення 08132");
  });

  it("uses the street for a courier", () => {
    expect(
      formatCheckoutDeliveryAddressHelper(
        buildDelivery({ method: "courier", street: " вул. Лесі, 5 ", apartment: "" })
      )
    ).toEqual({ title: "Нова Пошта · Кур’єр", address: "Київ, вул. Лесі, 5" });
  });

  it("falls back to an empty method label for an unknown method", () => {
    expect(
      formatCheckoutDeliveryAddressHelper(buildDelivery({ carrier: "ukr", method: "postomat" }))
        .title
    ).toBe("Укрпошта · ");
  });
});

describe("small checkout helpers", () => {
  it("formats the item meta with and without a variation", () => {
    expect(formatCheckoutItemMetaHelper(buildCartItem({ quantity: 2 }))).toBe("2 шт.");
    expect(formatCheckoutItemMetaHelper(buildCartItem({ variationLabel: "500 мл" }))).toBe(
      "500 мл · 1 шт."
    );
  });

  it("formats the delivery window", () => {
    expect(formatCheckoutDeliveryEstimateHelper("2026-10-07T10:00:00.000Z", "nova")).toMatch(/8/);
  });

  it("falls back to the first carrier", () => {
    expect(getCheckoutCarrierHelper("unknown" as never).id).toBe("nova");
  });

  it("offers Ukrposhta and the wallet only while switched on", () => {
    expect(getCheckoutAvailableCarriersHelper(ALL_SHOP_FEATURES).map(({ id }) => id)).toEqual([
      "nova",
      "ukr",
    ]);
    expect(
      getCheckoutAvailableCarriersHelper({ ...ALL_SHOP_FEATURES, isUkrposhtaEnabled: false })
    ).toHaveLength(1);
    expect(getCheckoutAvailablePaymentsHelper(ALL_SHOP_FEATURES)[0].id).toBe("wallet");
    expect(
      getCheckoutAvailablePaymentsHelper({
        ...ALL_SHOP_FEATURES,
        isAutomaticPaymentEnabled: false,
      }).map(({ id }) => id)
    ).toEqual(["manual", "cod"]);
  });

  it("prefers the main address of an enabled carrier", () => {
    const first = buildShipping({ id: "first", isMain: false });
    const main = buildShipping({ id: "main", isMain: true });
    const ukr = buildShipping({ id: "ukr", method: "ukr", isMain: true });

    expect(getCheckoutPreferredShippingHelper([first, main], ALL_SHOP_FEATURES)?.id).toBe("main");
    expect(
      getCheckoutPreferredShippingHelper([ukr, first], {
        ...ALL_SHOP_FEATURES,
        isUkrposhtaEnabled: false,
      })?.id
    ).toBe("first");
    expect(getCheckoutPreferredShippingHelper([], ALL_SHOP_FEATURES)).toBeUndefined();
  });
});

describe("readCheckoutPlacedOrderHelper", () => {
  it("reads a stored order", () => {
    window.localStorage.setItem(
      CHECKOUT_PLACED_ORDER_STORAGE_KEY,
      JSON.stringify({ id: "order-1", items: [] })
    );

    expect(readCheckoutPlacedOrderHelper()).toEqual({ id: "order-1", items: [] });
  });

  it("treats missing or malformed data as missing", () => {
    expect(readCheckoutPlacedOrderHelper()).toBeNull();

    window.localStorage.setItem(CHECKOUT_PLACED_ORDER_STORAGE_KEY, JSON.stringify({ id: 1 }));
    expect(readCheckoutPlacedOrderHelper()).toBeNull();

    window.localStorage.setItem(CHECKOUT_PLACED_ORDER_STORAGE_KEY, JSON.stringify({ id: "x" }));
    expect(readCheckoutPlacedOrderHelper()).toBeNull();
  });
});

describe("validateCheckoutFormHelper", () => {
  const valid = { name: "Шевченко Тарас", email: "t@example.com", phone: "+380 50 123 45 67" };

  it("points at the first field that needs attention", () => {
    const delivery = buildDelivery({ point: branch });

    expect(validateCheckoutFormHelper({ ...valid, name: "Тарас" }, delivery)).toBe(
      CHECKOUT_VALIDATION_MESSAGES.name
    );
    expect(validateCheckoutFormHelper({ ...valid, email: "bad" }, delivery)).toBe(
      CHECKOUT_VALIDATION_MESSAGES.email
    );
    expect(validateCheckoutFormHelper({ ...valid, phone: "123" }, delivery)).toBe(
      CHECKOUT_VALIDATION_MESSAGES.phone
    );
    expect(validateCheckoutFormHelper(valid, delivery)).toBeNull();
  });

  it("checks the street, the point or the point typed in by hand", () => {
    expect(validateCheckoutFormHelper(valid, buildDelivery({ method: "courier" }))).toBe(
      CHECKOUT_VALIDATION_MESSAGES.street
    );
    expect(
      validateCheckoutFormHelper(valid, buildDelivery({ method: "courier", street: "Лесі, 5" }))
    ).toBeNull();
    expect(validateCheckoutFormHelper(valid, buildDelivery())).toBe(
      CHECKOUT_VALIDATION_MESSAGES.point
    );
    expect(
      validateCheckoutFormHelper(
        valid,
        buildDelivery({ manualPoint: { city: "Київ", number: "" } })
      )
    ).toBe(CHECKOUT_VALIDATION_MESSAGES.manualPoint);
    expect(
      validateCheckoutFormHelper(
        valid,
        buildDelivery({ manualPoint: { city: "Київ", number: "3" } })
      )
    ).toBeNull();
  });
});

describe("findCheckoutDeliveryCityHelper", () => {
  it("takes a popular city without a lookup", async () => {
    await expect(findCheckoutDeliveryCityHelper(kyiv.name)).resolves.toBe(kyiv);
    expect(searchNovaPoshtaSettlements).not.toHaveBeenCalled();
  });

  it("looks up any other city by name", async () => {
    vi.mocked(searchNovaPoshtaSettlements).mockResolvedValue([village]);

    await expect(findCheckoutDeliveryCityHelper("Вишневе")).resolves.toBe(village);
    await expect(findCheckoutDeliveryCityHelper("Ірпінь")).resolves.toBeNull();
  });
});

describe("findCheckoutDeliveryPointHelper", () => {
  it("searches Nova Poshta by the point's number", async () => {
    vi.mocked(getNovaPoshtaWarehouses).mockResolvedValue([branch]);

    await expect(
      findCheckoutDeliveryPointHelper(buildDelivery(), "branch", branch.title)
    ).resolves.toBe(branch);
    expect(getNovaPoshtaWarehouses).toHaveBeenCalledWith(kyiv.id, "branch", "34");
  });

  it("searches Ukrposhta and is null without a match", async () => {
    vi.mocked(getUkrposhtaPostOffices).mockResolvedValue([branch]);

    await expect(
      findCheckoutDeliveryPointHelper(buildDelivery({ carrier: "ukr" }), "branch", "Відділення")
    ).resolves.toBeNull();
    expect(getUkrposhtaPostOffices).toHaveBeenCalledWith(kyiv, "");
  });
});

describe("resolveCheckoutDeliveryHelper", () => {
  it("is the default delivery without a saved address", async () => {
    await expect(resolveCheckoutDeliveryHelper([], ALL_SHOP_FEATURES)).resolves.toBe(
      CHECKOUT_DEFAULT_DELIVERY
    );
  });

  it("restores the city and the branch", async () => {
    vi.mocked(getNovaPoshtaWarehouses).mockResolvedValue([branch]);

    await expect(
      resolveCheckoutDeliveryHelper([buildShipping()], ALL_SHOP_FEATURES)
    ).resolves.toMatchObject({ carrier: "nova", method: "branch", city: kyiv, point: branch });
  });

  it("leaves the point empty when its lookup fails", async () => {
    vi.mocked(getNovaPoshtaWarehouses).mockRejectedValue(new Error("down"));

    await expect(
      resolveCheckoutDeliveryHelper([buildShipping()], ALL_SHOP_FEATURES)
    ).resolves.toMatchObject({ city: kyiv, point: null });
  });

  it("restores the street for a courier", async () => {
    const shipping = buildShipping({
      address: "Нова Пошта · Кур’єр: Київ, вул. Лесі, 5, кв. 3",
    });

    await expect(
      resolveCheckoutDeliveryHelper([shipping], ALL_SHOP_FEATURES)
    ).resolves.toMatchObject({ method: "courier", street: "вул. Лесі, 5, кв. 3" });
  });

  it("keeps the default city when the saved one cannot be found", async () => {
    vi.mocked(searchNovaPoshtaSettlements).mockRejectedValue(new Error("down"));

    await expect(
      resolveCheckoutDeliveryHelper(
        [buildShipping({ method: "ukr", address: "Невідоме місто" })],
        ALL_SHOP_FEATURES
      )
    ).resolves.toEqual({ ...CHECKOUT_DEFAULT_DELIVERY, carrier: "ukr", method: "branch" });
  });
});
