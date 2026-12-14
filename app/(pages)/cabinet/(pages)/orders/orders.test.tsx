import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { toastStore } from "@/app/core/providers/toast-provider/toast-store";
import { AUTH_ACCESS_TOKEN_COOKIE } from "@/app/shared/auth/constants/auth.constants";
import { cartStore } from "@/app/shared/cart/cart-store";
import { buildUserOrder, buildUserOrderItem, ORDER_ID } from "@/test/fixtures/cabinet";
import {
  buildProductDetails,
  buildVariation,
  PRODUCT_ID,
  SECOND_VARIATION_ID,
  VARIATION_ID,
} from "@/test/fixtures/products";
import { cookieStore } from "@/test/mocks/next-headers";
import { mockRouter } from "@/test/mocks/next-navigation";
import { buildTestAuthToken } from "@/test/utils/auth-token";
import { emptyResponse, getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { CabinetOrderPage } from "./[orderId]/components/cabinet-order-page/cabinet-order-page";
import { getOrderProducts } from "./api/get-order-products";
import { getUserOrder } from "./api/get-user-order";
import { getUserOrders } from "./api/get-user-orders";
import { CabinetOrders } from "./components/cabinet-orders/cabinet-orders";
import {
  CABINET_ORDERS_EMPTY_FILTER_LABEL,
  CABINET_ORDERS_EMPTY_LABEL,
  CABINET_ORDERS_REPEAT_ERROR_TOAST_TITLE,
} from "./components/cabinet-orders/constants/cabinet-orders.constants";
import { repeatCabinetOrderHelper } from "./components/cabinet-orders/helpers/repeat-cabinet-order";
import { buildUserOrderStepsHelper } from "./helpers/build-user-order-steps";
import { getUserOrderDeliveryAmountHelper } from "./helpers/get-user-order-delivery-amount";
import { toUserOrderItemViewHelper } from "./helpers/to-user-order-item-view";
import { toUserOrderViewHelper } from "./helpers/to-user-order-view";

const products = new Map([[PRODUCT_ID, buildProductDetails()]]);
const orderView = toUserOrderViewHelper(buildUserOrder(), products);

afterEach(() => {
  cartStore.clear();
  cartStore.close();
  toastStore.getSnapshot().forEach((toast) => toastStore.dismiss(toast.id));
});

describe("order view helpers", () => {
  it("map an order for the list and the details", () => {
    expect(orderView).toMatchObject({
      number: "#1001",
      quantity: 2,
      shipping: { carrier: "Нова Пошта" },
      recipient: { name: "Петренко Іван", phone: "+380 50 123 45 67" },
      payment: { method: "Накладений платіж", note: "Оплата при отриманні" },
      amounts: { subtotal: 400, discount: 40, couponCode: "SALE10", delivery: 0, total: 360 },
    });

    const bare = toUserOrderViewHelper(
      buildUserOrder({
        orderNumber: null,
        firstName: null,
        lastName: null,
        phoneNumber: null,
        couponCode: null,
      }),
      new Map()
    );
    expect(bare.number).toBe(`#${ORDER_ID.slice(0, 8).toUpperCase()}`);
    expect(bare.recipient).toEqual({ name: null, phone: null, email: "user@example.com" });
  });

  it("work out the delivery amount older orders folded into the total", () => {
    expect(
      getUserOrderDeliveryAmountHelper(
        buildUserOrder({ subtotalAmount: "100", discountAmount: "10", totalAmount: "150" })
      )
    ).toBe(60);
    expect(getUserOrderDeliveryAmountHelper(buildUserOrder())).toBe(0);
  });

  it("build the delivery trail for each status", () => {
    expect(
      buildUserOrderStepsHelper(buildUserOrder({ status: "pending" })).map((s) => s.state)
    ).toEqual(["current", "upcoming", "upcoming"]);
    expect(
      buildUserOrderStepsHelper(buildUserOrder({ status: "shipped" })).map((s) => s.state)
    ).toEqual(["done", "done", "current"]);
    expect(
      buildUserOrderStepsHelper(buildUserOrder({ status: "cancelled" })).map((s) => s.state)
    ).toEqual(["done", "cancelled"]);
  });

  it("offer a repeat only for the same, available offer", () => {
    const variable = buildProductDetails({
      variations: [buildVariation(), buildVariation({ id: SECOND_VARIATION_ID, isDefault: false })],
    });
    const line = buildUserOrderItem({
      variationId: VARIATION_ID,
      variation: { id: VARIATION_ID, name: "small", title: null, sku: "V-SKU" },
    });

    expect(toUserOrderItemViewHelper(line, variable)).toMatchObject({
      variationLabel: "small",
      sku: "V-SKU",
      cartItem: { id: VARIATION_ID },
    });
    expect(
      toUserOrderItemViewHelper(buildUserOrderItem({ variationId: "gone" }), variable).cartItem
    ).toBeNull();
    expect(
      toUserOrderItemViewHelper(buildUserOrderItem({ product: null }), undefined)
    ).toMatchObject({ name: "", sku: null, href: null, cartItem: null });
  });
});

describe("repeatCabinetOrderHelper", () => {
  it("puts the buyable lines back in the cart", () => {
    repeatCabinetOrderHelper(orderView);

    expect(cartStore.getItems()).toEqual([expect.objectContaining({ quantity: 2 })]);

    const [toast] = toastStore.getSnapshot();
    toast.actions?.[0].onClick();
    expect(cartStore.getIsOpen()).toBe(true);
  });

  it("reports when nothing can be bought", () => {
    repeatCabinetOrderHelper(toUserOrderViewHelper(buildUserOrder(), new Map()));

    expect(toastStore.getSnapshot()[0].title).toBe(CABINET_ORDERS_REPEAT_ERROR_TOAST_TITLE);
  });
});

describe("order reads", () => {
  it("read the user's orders and one order", async () => {
    cookieStore.seed({ [AUTH_ACCESS_TOKEN_COOKIE]: buildTestAuthToken({ sub: "u1" }) });
    const page = { items: [buildUserOrder()], total: 1, page: 1, limit: 20, totalPages: 1 };
    const fetchMock = mockFetch(jsonResponse(page));

    await expect(getUserOrders("u1", 2)).resolves.toEqual(page);
    expect(getFetchCall(fetchMock).url).toBe(
      "https://api.test/orders-client/by-user/u1?page=2&limit=20&shopId=shop-test"
    );

    mockFetch(jsonResponse(buildUserOrder()));
    await expect(getUserOrder(ORDER_ID)).resolves.toMatchObject({ id: ORDER_ID });

    mockFetch(emptyResponse(404));
    await expect(getUserOrder("missing")).resolves.toBeNull();
  });

  it("look up every ordered product once, skipping missing ones", async () => {
    const fetchMock = mockFetch(jsonResponse(buildProductDetails()), emptyResponse(404));

    const result = await getOrderProducts([
      buildUserOrder(),
      buildUserOrder({ items: [buildUserOrderItem(), buildUserOrderItem({ productId: "gone" })] }),
    ]);

    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect([...result.keys()]).toEqual([PRODUCT_ID]);
  });
});

describe("CabinetOrders", () => {
  const cancelled = toUserOrderViewHelper(
    buildUserOrder({ id: "o2", orderNumber: "1002", status: "cancelled" }),
    products
  );

  it("shows an empty state without orders", () => {
    render(<CabinetOrders orders={[]} page={1} totalPages={0} />);

    expect(screen.getByText(CABINET_ORDERS_EMPTY_LABEL)).toBeInTheDocument();
  });

  it("filters by status, opens details and goes back", async () => {
    const user = userEvent.setup();
    vi.spyOn(window, "scrollTo").mockImplementation(() => undefined);
    render(<CabinetOrders orders={[orderView, cancelled]} page={1} totalPages={2} />);

    expect(screen.getAllByRole("article")).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: /Відправлені/ }));
    expect(screen.getByText(CABINET_ORDERS_EMPTY_FILTER_LABEL)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Скасовані/ }));
    expect(screen.getAllByRole("article")).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: "Деталі" }));
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("#1002");

    await user.click(screen.getByRole("button", { name: /Повторити замовлення/ }));
    expect(cartStore.getItems()).toHaveLength(1);

    await user.click(screen.getByRole("button", { name: /До всіх замовлень/ }));
    expect(screen.getAllByRole("article")).toHaveLength(1);

    await user.click(
      within(screen.getByRole("article")).getByRole("button", { name: "Повторити" })
    );
    expect(cartStore.getItems()[0].quantity).toBe(4);
  });
});

describe("CabinetOrderPage", () => {
  it("shows the order with links, discounts and delivery, and goes back to the list", async () => {
    const user = userEvent.setup();
    const order = toUserOrderViewHelper(
      buildUserOrder({
        couponCode: null,
        subtotalAmount: "400",
        discountAmount: "40",
        totalAmount: "460",
        items: [
          buildUserOrderItem(),
          buildUserOrderItem({ id: "l2" }),
          buildUserOrderItem({ id: "l3" }),
          buildUserOrderItem({ id: "l4" }),
        ],
      }),
      products
    );

    render(<CabinetOrderPage order={order} />);

    expect(screen.getByText("Знижка")).toBeInTheDocument();
    expect(screen.getAllByRole("link", { name: "Морська сіль" })).toHaveLength(4);

    await user.click(screen.getByRole("button", { name: /До всіх замовлень/ }));
    expect(mockRouter.push).toHaveBeenCalledWith("/cabinet/orders");

    await user.click(screen.getByRole("button", { name: /Повторити замовлення/ }));
    expect(cartStore.getItems()).toHaveLength(1);
  });
});
