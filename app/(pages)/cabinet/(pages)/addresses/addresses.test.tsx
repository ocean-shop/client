import { screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toastStore } from "@/app/core/providers/toast-provider/toast-store";
import { CHECKOUT_DEFAULT_DELIVERY } from "@/app/(pages)/checkout/constants/checkout.constants";
import { getDeliveryPointsAction } from "@/app/shared/delivery/actions/get-delivery-points";
import { searchDeliveryCitiesAction } from "@/app/shared/delivery/actions/search-delivery-cities";
import { AUTH_ACCESS_TOKEN_COOKIE } from "@/app/shared/auth/constants/auth.constants";
import { DELIVERY_POPULAR_CITIES } from "@/app/shared/delivery/constants/delivery.constants";
import { buildUserShipping } from "@/test/fixtures/cabinet";
import { cookieStore } from "@/test/mocks/next-headers";
import { buildTestAuthToken } from "@/test/utils/auth-token";
import { emptyResponse, getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { renderWithProviders } from "@/test/utils/render";
import { createUserShippingAction } from "./actions/create-user-shipping";
import { removeUserShippingAction } from "./actions/remove-user-shipping";
import { setMainUserShippingAction } from "./actions/set-main-user-shipping";
import { getUserShippings } from "./api/get-user-shippings";
import { CabinetAddresses } from "./components/cabinet-addresses/cabinet-addresses";
import { buildCabinetAddressRequestHelper } from "./components/cabinet-addresses/components/cabinet-address-book/components/cabinet-address-form/helpers/build-cabinet-address-request";
import { validateCabinetAddressFormHelper } from "./components/cabinet-addresses/components/cabinet-address-book/components/cabinet-address-form/helpers/validate-cabinet-address-form";
import { toUserShippingViewHelper } from "./helpers/to-user-shipping-view";

vi.mock("@/app/shared/delivery/actions/get-delivery-points", () => ({
  getDeliveryPointsAction: vi.fn(),
}));
vi.mock("@/app/shared/delivery/actions/search-delivery-cities", () => ({
  searchDeliveryCitiesAction: vi.fn(),
}));

const SHIPPING_URL = "https://api.test/user/client/shipping/u1";
const BRANCH = { id: "wh-1", title: "Відділення №1", address: "вул. Хрещатик, 22", meta: "" };

const signIn = () =>
  cookieStore.seed({ [AUTH_ACCESS_TOKEN_COOKIE]: buildTestAuthToken({ sub: "u1" }) });

beforeEach(() => {
  vi.mocked(getDeliveryPointsAction).mockResolvedValue({ ok: true, points: [BRANCH] });
  vi.mocked(searchDeliveryCitiesAction).mockResolvedValue({ ok: true, cities: [] });
});

afterEach(() => {
  toastStore.getSnapshot().forEach((toast) => toastStore.dismiss(toast.id));
});

describe("address helpers", () => {
  it("split the saved line into a title and an address", () => {
    expect(
      toUserShippingViewHelper(buildUserShipping({ address: "Кур’єр: Київ, вул. 1" }))
    ).toMatchObject({ title: "Кур’єр", address: "Київ, вул. 1", icon: "local_shipping" });
    expect(
      toUserShippingViewHelper(buildUserShipping({ method: "ukr", address: "Київ, 01001" }))
    ).toMatchObject({ title: "Укрпошта", address: "Київ, 01001", icon: "markunread_mailbox" });
  });

  it("validate each delivery method", () => {
    const courier = { ...CHECKOUT_DEFAULT_DELIVERY, method: "courier" as const };

    expect(validateCabinetAddressFormHelper(courier)).toEqual({
      street: "Вкажіть вулицю та номер будинку.",
    });
    expect(validateCabinetAddressFormHelper({ ...courier, street: "вул. 1" })).toBeNull();
    expect(validateCabinetAddressFormHelper(CHECKOUT_DEFAULT_DELIVERY)).toEqual({
      point: "Оберіть відділення або поштомат.",
    });
    expect(
      validateCabinetAddressFormHelper({ ...CHECKOUT_DEFAULT_DELIVERY, point: BRANCH })
    ).toBeNull();
    expect(
      validateCabinetAddressFormHelper({
        ...CHECKOUT_DEFAULT_DELIVERY,
        manualPoint: { city: "Київ", number: "" },
      })
    ).toEqual({ point: "Вкажіть населений пункт і номер відділення або поштомату." });
    expect(
      validateCabinetAddressFormHelper({
        ...CHECKOUT_DEFAULT_DELIVERY,
        manualPoint: { city: "Київ", number: "5" },
      })
    ).toBeNull();
  });

  it("build the request as one capped line", () => {
    const request = buildCabinetAddressRequestHelper(
      { ...CHECKOUT_DEFAULT_DELIVERY, point: BRANCH },
      true
    );

    expect(request).toMatchObject({ method: "nova", isMain: true });
    expect(request.address).toContain("Відділення №1");
    expect(
      buildCabinetAddressRequestHelper(
        { ...CHECKOUT_DEFAULT_DELIVERY, method: "courier", street: "в".repeat(400) },
        false
      ).address
    ).toHaveLength(255);
  });
});

describe("address actions and reads", () => {
  it("refuse guests", async () => {
    await expect(
      createUserShippingAction({ method: "nova", isMain: false, address: "x" })
    ).resolves.toMatchObject({ ok: false, status: 401 });
    await expect(removeUserShippingAction("s1")).resolves.toMatchObject({ ok: false });
    await expect(setMainUserShippingAction("s1")).resolves.toMatchObject({ ok: false });
  });

  it("call the shipping routes for the signed-in user", async () => {
    signIn();
    const fetchMock = mockFetch(
      jsonResponse(buildUserShipping()),
      emptyResponse(204),
      emptyResponse(204),
      jsonResponse([buildUserShipping()])
    );

    await expect(
      createUserShippingAction({ method: "nova", isMain: true, address: "a" })
    ).resolves.toMatchObject({ ok: true, shipping: { id: "ship-1" } });
    await expect(setMainUserShippingAction("s1")).resolves.toEqual({ ok: true });
    await expect(removeUserShippingAction("s1")).resolves.toEqual({ ok: true });
    await expect(getUserShippings("u1")).resolves.toHaveLength(1);

    expect(getFetchCall(fetchMock, 0)).toMatchObject({
      url: SHIPPING_URL,
      init: { method: "POST" },
    });
    expect(getFetchCall(fetchMock, 1)).toMatchObject({
      url: `${SHIPPING_URL}/s1/main`,
      init: { method: "PATCH" },
    });
    expect(getFetchCall(fetchMock, 2)).toMatchObject({
      url: `${SHIPPING_URL}/s1`,
      init: { method: "DELETE" },
    });
  });

  it("pass backend failures on", async () => {
    signIn();
    mockFetch(jsonResponse({ message: "Помилка" }, { status: 400 }));

    await expect(
      createUserShippingAction({ method: "nova", isMain: true, address: "a" })
    ).resolves.toMatchObject({ ok: false, status: 400 });
    await expect(setMainUserShippingAction("s1")).resolves.toMatchObject({ ok: false });
    await expect(removeUserShippingAction("s1")).resolves.toMatchObject({ ok: false });
  });
});

describe("CabinetAddresses", () => {
  const main = toUserShippingViewHelper(buildUserShipping());
  const other = toUserShippingViewHelper(
    buildUserShipping({ id: "ship-2", isMain: false, address: "Кур’єр: Львів, вул. 2" })
  );

  it("shows an empty state", () => {
    renderWithProviders(<CabinetAddresses addresses={[]} />);

    expect(screen.getByText(/Ви ще не зберегли жодної адреси/)).toBeInTheDocument();
  });

  it("makes an address main", async () => {
    signIn();
    mockFetch(emptyResponse(204));
    const { user } = renderWithProviders(<CabinetAddresses addresses={[main, other]} />);

    expect(screen.getByText("Основна")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Зробити основною" }));

    expect(await screen.findByText("Основну адресу змінено")).toBeInTheDocument();
  });

  it("reports a failed change in a toast", async () => {
    signIn();
    mockFetch(jsonResponse({ message: "Ні" }, { status: 500 }));
    const { user } = renderWithProviders(<CabinetAddresses addresses={[main, other]} />);

    await user.click(screen.getByRole("button", { name: "Зробити основною" }));

    await waitFor(() =>
      expect(toastStore.getSnapshot()[0]).toMatchObject({
        title: "Не вдалося зробити адресу основною",
      })
    );
  });

  it("removes an address after confirming", async () => {
    signIn();
    mockFetch(emptyResponse(204));
    const { user } = renderWithProviders(<CabinetAddresses addresses={[main]} />);

    await user.click(screen.getByRole("button", { name: "Видалити" }));
    expect(screen.getByText(/Це основна адреса/)).toBeInTheDocument();

    const confirm = screen
      .getAllByRole("button", { name: "Видалити" })
      .find((button) => button.closest("[role='dialog']"));
    await user.click(confirm as HTMLElement);

    expect(await screen.findByText("Адресу видалено")).toBeInTheDocument();
  });

  it("closes the remove dialog on cancel", async () => {
    const { user } = renderWithProviders(<CabinetAddresses addresses={[other]} />);

    await user.click(screen.getByRole("button", { name: "Видалити" }));
    const dialog = screen.getByRole("dialog");
    await user.click(screen.getAllByRole("button", { name: "Скасувати" })[0]);

    await waitFor(() => expect(dialog).toHaveAttribute("aria-hidden", "true"));
  });

  it("validates and saves a branch address", async () => {
    signIn();
    const fetchMock = mockFetch(jsonResponse(buildUserShipping()));
    const { user } = renderWithProviders(<CabinetAddresses addresses={[main]} />);

    await user.click(screen.getByRole("button", { name: /Додати/ }));
    expect(screen.getByText("Нова адреса")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Зберегти адресу" }));
    expect(screen.getByText("Оберіть відділення або поштомат.")).toBeInTheDocument();

    await user.click(await screen.findByRole("radio", { name: /Відділення №1/ }));
    await user.click(screen.getByRole("checkbox", { name: "Зробити основною адресою" }));
    await user.click(screen.getByRole("button", { name: "Зберегти адресу" }));

    expect(await screen.findByText("Адресу збережено")).toBeInTheDocument();
    expect(JSON.parse(String(getFetchCall(fetchMock).init?.body))).toMatchObject({
      method: "nova",
      isMain: true,
    });
  });

  it("asks a courier address for a street and lets the city change", async () => {
    signIn();
    mockFetch(jsonResponse(buildUserShipping()));
    const { user } = renderWithProviders(<CabinetAddresses addresses={[]} />);

    await user.click(screen.getByRole("button", { name: /Додати/ }));
    await user.click(screen.getByRole("radio", { name: /Кур’єр Нової Пошти/ }));
    await user.click(screen.getByRole("button", { name: "Зберегти адресу" }));
    expect(screen.getByText("Вкажіть вулицю та номер будинку.")).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: new RegExp(DELIVERY_POPULAR_CITIES[0].name) })
    );
    await user.click(
      screen.getByRole("button", { name: new RegExp(DELIVERY_POPULAR_CITIES[1].name) })
    );
    await user.type(screen.getByLabelText(/^Вулиця, будинок/), "вул. Зелена, 1");
    await user.type(screen.getByLabelText("Квартира, під’їзд, поверх"), "кв. 2");
    expect(screen.queryByRole("checkbox")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Зберегти адресу" }));
    expect(await screen.findByText("Адресу збережено")).toBeInTheDocument();
  });

  it("hides Ukrposhta when it is switched off and cancels adding", async () => {
    const { user } = renderWithProviders(<CabinetAddresses addresses={[]} />, {
      features: { isUkrposhtaEnabled: false },
    });

    await user.click(screen.getByRole("button", { name: /Додати/ }));
    expect(screen.queryByRole("radio", { name: /Укрпошти/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Скасувати" }));
    expect(screen.getByText("Збережені адреси")).toBeInTheDocument();
  });

  it("falls back to a manual point when the carrier list fails", async () => {
    vi.mocked(getDeliveryPointsAction).mockResolvedValue({ ok: false, status: 503 });
    signIn();
    mockFetch(jsonResponse(buildUserShipping()));
    const { user } = renderWithProviders(<CabinetAddresses addresses={[]} />);

    await user.click(screen.getByRole("button", { name: /Додати/ }));
    const number = await screen.findByLabelText("Номер відділення", {}, { timeout: 3000 });
    await user.type(number, "1a2");
    expect(number).toHaveValue("12");

    await user.click(screen.getByRole("button", { name: "Зберегти адресу" }));
    expect(await screen.findByText("Адресу збережено")).toBeInTheDocument();
  });
});
