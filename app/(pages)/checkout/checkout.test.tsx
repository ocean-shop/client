import { screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toastStore } from "@/app/core/providers/toast-provider/toast-store";
import { cartStore } from "@/app/shared/cart/cart-store";
import { getDeliveryPointsAction } from "@/app/shared/delivery/actions/get-delivery-points";
import { searchDeliveryCitiesAction } from "@/app/shared/delivery/actions/search-delivery-cities";
import type { DeliveryCity, DeliveryPoint } from "@/app/shared/delivery/types/delivery.types";
import { createOrderAction } from "@/app/shared/orders/actions/create-order";
import { quoteOrderAction } from "@/app/shared/orders/actions/quote-order";
import type { Order, OrderQuote } from "@/app/shared/orders/types/orders.types";
import { buildCartItem, VARIATION_ID } from "@/test/fixtures/products";
import { mockRouter } from "@/test/mocks/next-navigation";
import { ALL_SHOP_FEATURES, renderWithProviders } from "@/test/utils/render";
import { CheckoutView } from "./components/checkout-view/checkout-view";
import {
  CHECKOUT_DEFAULT_DELIVERY,
  CHECKOUT_EMPTY_CONTACT,
  CHECKOUT_PLACED_ORDER_STORAGE_KEY,
  CHECKOUT_VALIDATION_MESSAGES,
} from "./constants/checkout.constants";
import { CheckoutSuccessView } from "./success/components/checkout-success-view/checkout-success-view";
import type {
  CheckoutContact,
  CheckoutDelivery,
  CheckoutPlacedOrder,
} from "./types/checkout.types";

vi.mock("@/app/shared/orders/actions/quote-order", () => ({ quoteOrderAction: vi.fn() }));
vi.mock("@/app/shared/orders/actions/create-order", () => ({ createOrderAction: vi.fn() }));
vi.mock("@/app/shared/delivery/actions/search-delivery-cities", () => ({
  searchDeliveryCitiesAction: vi.fn(),
}));
vi.mock("@/app/shared/delivery/actions/get-delivery-points", () => ({
  getDeliveryPointsAction: vi.fn(),
}));

/** Failed carrier lookups are retried once after a second, so their error state takes a while. */
const RETRY_WAIT = { timeout: 3000 };

const VALID_CONTACT: CheckoutContact = {
  name: "Шевченко Тарас",
  email: "t@example.com",
  phone: "0501234567",
};

const branch: DeliveryPoint = {
  id: "point-34",
  title: "Відділення №34",
  address: "вул. Хрещатик, 22",
  meta: "до 30 кг",
};

const village: DeliveryCity = {
  id: "village-ref",
  name: "Вишневе",
  area: "Київська",
  district: "Бучанський",
  region: "Бучанський р-н, Київська обл.",
};

const order: Order = {
  id: "order-1",
  orderNumber: "1001",
  subtotalAmount: "200.00",
  discountAmount: "0.00",
  totalAmount: "200.00",
  couponCode: null,
  createdAt: "2026-10-07T10:00:00.000Z",
};

const quote = (overrides: Partial<OrderQuote> = {}): OrderQuote => ({
  items: [],
  subtotalAmount: 200,
  discountAmount: 20,
  totalAmount: 180,
  coupon: { code: "SEA10", type: "fixed", value: 20 },
  ...overrides,
});

const fillCart = () => {
  cartStore.add(buildCartItem(), 1);
};

const renderCheckout = ({
  contact = CHECKOUT_EMPTY_CONTACT,
  delivery = CHECKOUT_DEFAULT_DELIVERY,
  isSignedIn = false,
  features = {},
}: {
  contact?: CheckoutContact;
  delivery?: CheckoutDelivery;
  isSignedIn?: boolean;
  features?: object;
} = {}) =>
  renderWithProviders(
    <CheckoutView initialContact={contact} initialDelivery={delivery} isSignedIn={isSignedIn} />,
    { features: { ...ALL_SHOP_FEATURES, ...features } }
  );

const placeButton = () => screen.getByRole("button", { name: /Підтвердити замовлення/ });

beforeEach(() => {
  vi.mocked(quoteOrderAction).mockReset();
  vi.mocked(createOrderAction).mockReset();
  vi.mocked(searchDeliveryCitiesAction).mockReset();
  vi.mocked(getDeliveryPointsAction).mockReset();
  vi.mocked(getDeliveryPointsAction).mockResolvedValue({ ok: true, points: [branch] });
});

afterEach(() => {
  cartStore.clear();
  cartStore.close();
  toastStore.getSnapshot().forEach((toast) => toastStore.dismiss(toast.id));
});

describe("CheckoutView", () => {
  it("tells the visitor the cart is empty", () => {
    renderCheckout();

    expect(screen.getByText("Кошик порожній")).toBeInTheDocument();
  });

  it("offers a guest to sign in and points at the first missing field", async () => {
    fillCart();
    const { user } = renderCheckout();

    expect(screen.getByText("Вже купували в Ocean?")).toBeInTheDocument();
    expect(screen.getByText("Морська сіль")).toBeInTheDocument();

    await user.click(placeButton());

    expect(screen.getByRole("alert")).toHaveTextContent(CHECKOUT_VALIDATION_MESSAGES.name);
    expect(createOrderAction).not.toHaveBeenCalled();
  });

  it("places the order and moves to the success page", async () => {
    fillCart();
    vi.mocked(createOrderAction).mockResolvedValue({ ok: true, order });
    const { user } = renderCheckout({ isSignedIn: true });

    expect(screen.queryByText("Вже купували в Ocean?")).not.toBeInTheDocument();

    await user.type(screen.getByLabelText(/^ПІБ/), VALID_CONTACT.name);
    await user.type(screen.getByLabelText(/^Email/), VALID_CONTACT.email);
    await user.type(screen.getByLabelText(/^Мобільний/), VALID_CONTACT.phone);
    await user.click(await screen.findByRole("radio", { name: /Відділення №34/ }));
    await user.click(screen.getByRole("radio", { name: /Оплатити вручну/ }));
    await user.click(placeButton());

    await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith("/checkout/success"));
    expect(createOrderAction).toHaveBeenCalledWith(
      expect.objectContaining({ lastName: "Шевченко", paymentMethod: "manual" })
    );
    expect(cartStore.getItems()).toEqual([]);
    expect(
      JSON.parse(window.localStorage.getItem(CHECKOUT_PLACED_ORDER_STORAGE_KEY) ?? "null")
    ).toMatchObject({ id: "order-1", number: "1001" });
  });

  it("reports a refused or failed order with a toast", async () => {
    fillCart();
    vi.mocked(createOrderAction)
      .mockResolvedValueOnce({ ok: false, status: 409, message: "Товар закінчився" })
      .mockRejectedValueOnce(new Error("offline"));
    const { user } = renderCheckout({
      contact: VALID_CONTACT,
      delivery: { ...CHECKOUT_DEFAULT_DELIVERY, point: branch },
    });

    await user.click(placeButton());
    await waitFor(() =>
      expect(toastStore.getSnapshot()).toEqual([
        expect.objectContaining({ message: "Товар закінчився" }),
      ])
    );

    await user.click(placeButton());
    await waitFor(() => expect(toastStore.getSnapshot()).toHaveLength(2));
    expect(mockRouter.replace).not.toHaveBeenCalled();
    expect(cartStore.getItems()).toHaveLength(1);
  });

  it("adds the cash-on-delivery fee", async () => {
    fillCart();
    const { user } = renderCheckout();

    expect(screen.queryByText("Комісія накладеного платежу")).not.toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: /Накладений платіж/ }));

    expect(screen.getByText("Комісія накладеного платежу")).toBeInTheDocument();
  });

  it("hides the promo code while coupons are off", () => {
    fillCart();
    renderCheckout({ features: { isCouponsEnabled: false, isAutomaticPaymentEnabled: false } });

    expect(screen.queryByRole("textbox", { name: "Промокод" })).not.toBeInTheDocument();
    expect(screen.queryByRole("radio", { name: /Apple Pay/ })).not.toBeInTheDocument();
  });

  it("opens the cart from the summary", async () => {
    fillCart();
    const { user } = renderCheckout();

    await user.click(screen.getByRole("button", { name: "Редагувати" }));

    expect(cartStore.getIsOpen()).toBe(true);
  });
});

describe("CheckoutView promo code", () => {
  it("applies a code the backend accepts and removes it again", async () => {
    fillCart();
    vi.mocked(quoteOrderAction).mockResolvedValue({ ok: true, quote: quote() });
    const { user } = renderCheckout({ contact: VALID_CONTACT });

    await user.type(screen.getByRole("textbox", { name: "Промокод" }), " sea10 ");
    await user.click(screen.getByRole("button", { name: "Застосувати" }));

    expect(await screen.findByText("Промокод застосовано")).toBeInTheDocument();
    expect(screen.getByText("Промокод SEA10")).toBeInTheDocument();
    expect(quoteOrderAction).toHaveBeenCalledWith({
      items: [expect.objectContaining({ quantity: 1 })],
      couponCode: "SEA10",
      phoneNumber: "+380501234567",
    });

    await user.click(screen.getByRole("button", { name: "Видалити промокод" }));

    expect(screen.getByRole("textbox", { name: "Промокод" })).toHaveValue("");
  });

  it("shows why a code was refused until it is edited", async () => {
    fillCart();
    vi.mocked(quoteOrderAction).mockResolvedValue({
      ok: false,
      status: 422,
      message: "Термін дії минув",
    });
    const { user } = renderCheckout();
    const input = screen.getByRole("textbox", { name: "Промокод" });

    await user.click(screen.getByRole("button", { name: "Застосувати" }));
    expect(quoteOrderAction).not.toHaveBeenCalled();

    await user.type(input, "OLD");
    await user.click(screen.getByRole("button", { name: "Застосувати" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Термін дії минув");
    expect(input).toHaveAttribute("aria-invalid", "true");

    await user.type(input, "2");

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("ignores a quote for a different code", async () => {
    fillCart();
    vi.mocked(quoteOrderAction).mockResolvedValue({
      ok: true,
      quote: quote({ coupon: { code: "OTHER", type: "fixed", value: 5 } }),
    });
    const { user } = renderCheckout();

    await user.type(screen.getByRole("textbox", { name: "Промокод" }), "SEA10{Enter}");

    await waitFor(() => expect(quoteOrderAction).toHaveBeenCalled());
    await waitFor(() => expect(screen.getByRole("button", { name: "Застосувати" })).toBeEnabled());
    expect(screen.queryByText("Промокод застосовано")).not.toBeInTheDocument();
  });
});

describe("CheckoutView delivery", () => {
  it("switches carrier and method, keeping a method the new carrier offers", async () => {
    fillCart();
    const { user } = renderCheckout();
    const methods = screen.getByRole("radiogroup", { name: "Спосіб доставки" });

    await user.click(within(methods).getByRole("radio", { name: /Поштомат/ }));
    expect(screen.getByText("Оберіть поштомат")).toBeInTheDocument();

    await user.click(screen.getByRole("radio", { name: /Укрпошта/ }));
    expect(within(methods).getByRole("radio", { name: /Відділення/ })).toHaveAttribute(
      "aria-checked",
      "true"
    );

    await user.click(within(methods).getByRole("radio", { name: /Кур’єр/ }));
    await user.click(screen.getByRole("radio", { name: /Нова Пошта/ }));
    expect(within(methods).getByRole("radio", { name: /Кур’єр/ })).toHaveAttribute(
      "aria-checked",
      "true"
    );

    await user.type(screen.getByLabelText(/^Вулиця, будинок/), "вул. Лесі, 5");
    await user.type(screen.getByLabelText(/^Квартира/), "3");

    expect(screen.getByLabelText(/^Вулиця, будинок/)).toHaveValue("вул. Лесі, 5");
    expect(screen.getByLabelText(/^Квартира/)).toHaveValue("3");
  });

  it("searches the points and says when nothing matches", async () => {
    fillCart();
    vi.mocked(getDeliveryPointsAction).mockImplementation(async ({ searchTerm }) => ({
      ok: true,
      points: searchTerm ? [] : [branch],
    }));
    const { user } = renderCheckout({
      delivery: { ...CHECKOUT_DEFAULT_DELIVERY, point: { ...branch, id: "kept", title: "Мій" } },
    });

    expect(await screen.findByRole("radio", { name: /Відділення №34/ })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: /Мій/ })).toHaveAttribute("aria-checked", "true");

    await user.type(screen.getByPlaceholderText("Номер або адреса"), "999");

    await waitFor(() =>
      expect(screen.queryByRole("radio", { name: /Відділення №34/ })).not.toBeInTheDocument()
    );
    expect(screen.getByRole("radio", { name: /Мій/ })).toBeInTheDocument();
  });

  it("says when a city has no points", async () => {
    fillCart();
    vi.mocked(getDeliveryPointsAction).mockResolvedValue({ ok: true, points: [] });
    renderCheckout();

    expect(
      await screen.findByText("Нічого не знайдено. Спробуйте інший номер чи адресу.")
    ).toBeInTheDocument();
  });

  it("lets the point be typed in by hand when the list fails", async () => {
    fillCart();
    vi.mocked(getDeliveryPointsAction).mockResolvedValue({ ok: false, status: 503 });
    const { user } = renderCheckout({ contact: VALID_CONTACT });

    expect(
      await screen.findByText(/Не вдалося завантажити відділення/, undefined, RETRY_WAIT)
    ).toBeInTheDocument();

    const cityInput = screen.getByLabelText(/^Місто або село/);
    expect(cityInput).toHaveValue("Київ");

    await user.type(screen.getByLabelText(/^Номер відділення/), "1a2");
    expect(screen.getByLabelText(/^Номер відділення/)).toHaveValue("12");

    await user.clear(cityInput);
    await user.type(cityInput, "Вишневе");
    expect(cityInput).toHaveValue("Вишневе");

    await user.click(placeButton());
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("searches cities and picks one", async () => {
    fillCart();
    vi.mocked(searchDeliveryCitiesAction).mockResolvedValue({ ok: true, cities: [village] });
    const { user } = renderCheckout();

    await user.click(screen.getByRole("button", { name: /Київ/ }));
    expect(screen.getByText("Популярні міста")).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText("Почніть вводити назву"), "Виш");
    await user.click(await screen.findByRole("button", { name: /Вишневе/ }));

    expect(screen.getByRole("button", { name: /Вишневе/ })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
    expect(searchDeliveryCitiesAction).toHaveBeenCalledWith("Виш");
  });

  it("keeps the city when the same one is picked, and closes on Escape", async () => {
    fillCart();
    const { user } = renderCheckout();
    const trigger = screen.getByRole("button", { name: /Київ/ });

    await user.click(trigger);
    await user.click(screen.getAllByRole("button", { name: /Київ/ })[1]);
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    await user.click(trigger);
    await user.keyboard("{Escape}");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
  });

  it("says when the city search finds nothing or fails", async () => {
    fillCart();
    vi.mocked(searchDeliveryCitiesAction)
      .mockResolvedValueOnce({ ok: true, cities: [] })
      .mockResolvedValue({ ok: false, status: 503 });
    const { user } = renderCheckout();

    await user.click(screen.getByRole("button", { name: /Київ/ }));
    const search = screen.getByPlaceholderText("Почніть вводити назву");

    await user.type(search, "Ццц");
    expect(await screen.findByText("Нічого не знайдено")).toBeInTheDocument();

    await user.type(search, "ц");
    expect(
      await screen.findByText(/Пошук зараз недоступний/, undefined, RETRY_WAIT)
    ).toBeInTheDocument();
  });
});

describe("CheckoutSuccessView", () => {
  const placed: CheckoutPlacedOrder = {
    id: "order-1",
    number: "1001",
    email: "t@example.com",
    delivery: { ...CHECKOUT_DEFAULT_DELIVERY, point: branch },
    payment: "cod",
    items: [buildCartItem({ quantity: 2 }), buildCartItem({ id: VARIATION_ID, quantity: 1 })],
    coupon: { code: "SEA10", discount: 20 },
    total: 600,
    placedAt: "2026-10-07T10:00:00.000Z",
  };

  it("says the order is missing when none was placed here", () => {
    renderWithProviders(<CheckoutSuccessView isSignedIn={false} />);

    expect(screen.getByText("Замовлення не знайдено")).toBeInTheDocument();
  });

  it("shows the placed order", () => {
    window.localStorage.setItem(CHECKOUT_PLACED_ORDER_STORAGE_KEY, JSON.stringify(placed));
    renderWithProviders(<CheckoutSuccessView isSignedIn />);

    expect(screen.getByText("#1001")).toBeInTheDocument();
    expect(screen.getByText("Нова Пошта · Відділення №34")).toBeInTheDocument();
    expect(screen.getByText("Накладений платіж")).toBeInTheDocument();
    expect(screen.getByText("Промокод SEA10")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Мої замовлення" })).toBeInTheDocument();
  });

  it("leaves out the coupon and the orders link when they do not apply", () => {
    window.localStorage.setItem(
      CHECKOUT_PLACED_ORDER_STORAGE_KEY,
      JSON.stringify({ ...placed, coupon: null, payment: "unknown" })
    );
    renderWithProviders(<CheckoutSuccessView isSignedIn={false} />);

    expect(screen.queryByText("Промокод SEA10")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Мої замовлення" })).not.toBeInTheDocument();
  });
});
