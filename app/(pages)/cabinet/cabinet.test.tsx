import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { toastStore } from "@/app/core/providers/toast-provider/toast-store";
import { logoutAction } from "@/app/shared/auth/actions/logout";
import { AUTH_ACCESS_TOKEN_COOKIE } from "@/app/shared/auth/constants/auth.constants";
import { buildUserOrder, buildUserShipping } from "@/test/fixtures/cabinet";
import { buildProduct, buildProductDetails, PRODUCT_ID } from "@/test/fixtures/products";
import { cookieStore } from "@/test/mocks/next-headers";
import { mockRouter, navigationState } from "@/test/mocks/next-navigation";
import { buildTestAuthToken } from "@/test/utils/auth-token";
import { getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { renderWithProviders } from "@/test/utils/render";
import { getUserDashboard } from "./api/get-user-dashboard";
import { CabinetMobileNav } from "./components/cabinet-mobile-nav/cabinet-mobile-nav";
import { CabinetOverview } from "./components/cabinet-overview/cabinet-overview";
import { CabinetPageHeader } from "./components/cabinet-page-header/cabinet-page-header";
import { CabinetSidebar } from "./components/cabinet-sidebar/cabinet-sidebar";
import {
  CABINET_LOGOUT_ERROR_TOAST_TITLE,
  CABINET_LOGOUT_LABEL,
} from "./constants/cabinet.constants";
import { buildCabinetOverviewStatsHelper } from "./components/cabinet-overview/helpers/build-cabinet-overview-stats";
import { formatCabinetPhoneHelper } from "./helpers/format-cabinet-phone";
import { getCabinetGreetingNameHelper } from "./helpers/get-cabinet-greeting-name";
import { getCabinetUserDisplayHelper } from "./helpers/get-cabinet-user-display";
import { isCabinetPathActiveHelper } from "./helpers/is-cabinet-path-active";
import { parseCabinetPageHelper } from "./helpers/parse-cabinet-page";
import { runCabinetActionHelper } from "./helpers/run-cabinet-action";
import { toCabinetActiveOrderHelper } from "./helpers/to-cabinet-active-order";
import { toCabinetOverviewHelper } from "./helpers/to-cabinet-overview";
import { useCabinetPagination } from "./hooks/use-cabinet-pagination";
import type { CabinetOverview as CabinetOverviewData } from "./types/cabinet.types";

vi.mock("@/app/shared/auth/actions/logout", () => ({ logoutAction: vi.fn() }));

const products = new Map([[PRODUCT_ID, buildProductDetails()]]);

const dashboard = {
  lastActiveOrders: [buildUserOrder()],
  ordersCount: 3,
  activeOrdersCount: 1,
  favoriteProductsCount: 2,
  mainShipping: buildUserShipping(),
  lastFavoriteProducts: [buildProduct()],
};

const overview: CabinetOverviewData = toCabinetOverviewHelper(dashboard, products, "Іван");

describe("cabinet helpers", () => {
  it("format phones and pick the greeting name", () => {
    expect(formatCabinetPhoneHelper("+380501234567")).toBe("+380 50 123 45 67");
    expect(formatCabinetPhoneHelper("12345")).toBe("12345");

    expect(getCabinetGreetingNameHelper("Петренко Іван Іванович")).toBe("Іван");
    expect(getCabinetGreetingNameHelper(" Іван ")).toBe("Іван");
    expect(getCabinetGreetingNameHelper(null)).toBeNull();
  });

  it("present the user by email or phone", () => {
    expect(
      getCabinetUserDisplayHelper({
        id: "1",
        email: "ann@test.ua",
        mobileNumber: "+380501234567",
        role: null,
      })
    ).toEqual({ title: "ann@test.ua", subtitle: "+380 50 123 45 67", initial: "A" });
    expect(
      getCabinetUserDisplayHelper({ id: "1", email: null, mobileNumber: null, role: null })
    ).toEqual({ title: "", subtitle: null, initial: null });
  });

  it("match active cabinet paths and pages", () => {
    expect(isCabinetPathActiveHelper("/cabinet", "/cabinet")).toBe(true);
    expect(isCabinetPathActiveHelper("/cabinet", "/cabinet/orders")).toBe(false);
    expect(isCabinetPathActiveHelper("/cabinet/orders", "/cabinet/orders/1")).toBe(true);

    expect(parseCabinetPageHelper("3")).toBe(3);
    expect(parseCabinetPageHelper("0")).toBe(1);
    expect(parseCabinetPageHelper(undefined)).toBe(1);
  });

  it("run actions and toast their failures", async () => {
    await expect(runCabinetActionHelper(async () => ({ ok: true }), "T")).resolves.toBe(true);
    await expect(
      runCabinetActionHelper(async () => ({ ok: false, status: 400, message: "Bad" }), "T")
    ).resolves.toBe(false);
    await expect(runCabinetActionHelper(() => Promise.reject(new Error("x")), "T")).resolves.toBe(
      false
    );

    expect(toastStore.getSnapshot().map((toast) => toast.message)).toContain("Bad");
  });

  it("build the overview from the dashboard", () => {
    expect(overview).toMatchObject({
      greetingName: "Іван",
      ordersCount: 3,
      activeOrder: { number: "#1001", status: "processing", totalAmount: 360 },
      favorites: [{ id: PRODUCT_ID, price: 200 }],
      mainAddress: { title: "Нова Пошта · Відділення №1", address: "Київ, вул. Хрещатик, 22" },
    });
    expect(
      toCabinetActiveOrderHelper(buildUserOrder({ status: "cancelled" }), products)
    ).toBeNull();
    expect(
      toCabinetOverviewHelper(
        { ...dashboard, lastActiveOrders: [], mainShipping: null },
        products,
        null
      )
    ).toMatchObject({ activeOrder: null, mainAddress: null });
  });

  it("word the shortcut cards for empty and filled sections", () => {
    const filled = buildCabinetOverviewStatsHelper(overview);
    const noActive = buildCabinetOverviewStatsHelper({ ...overview, activeOrdersCount: 0 });
    const empty = buildCabinetOverviewStatsHelper({
      ...overview,
      ordersCount: 0,
      favoritesCount: 0,
      mainAddress: null,
    });

    expect(filled.map((stat) => stat.value)).toEqual([
      "3 замовлення",
      "2 товари",
      "Нова Пошта · Відділення №1",
    ]);
    expect(filled[0].note).toBe("1 в роботі");
    expect(noActive[0].note).not.toBe(filled[0].note);
    expect(empty.map((stat) => stat.value)).toEqual([
      "Замовлень ще немає",
      "Список порожній",
      "Не вказано",
    ]);
  });
});

describe("getUserDashboard", () => {
  it("reads the dashboard with the session token", async () => {
    cookieStore.seed({ [AUTH_ACCESS_TOKEN_COOKIE]: buildTestAuthToken({ sub: "u1" }) });
    const fetchMock = mockFetch(jsonResponse(dashboard));

    await expect(getUserDashboard("u1")).resolves.toEqual(dashboard);
    expect(getFetchCall(fetchMock).url).toBe(
      "https://api.test/user/client/dashboard/u1?shopId=shop-test"
    );
  });
});

describe("CabinetOverview", () => {
  it("greets the user and shows the active order, stats and favourites", () => {
    render(<CabinetOverview overview={overview} />);

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Вітаємо, Іван");
    expect(screen.getByText("Морська сіль")).toBeInTheDocument();
    expect(screen.getAllByRole("link").length).toBeGreaterThan(3);
  });

  it("shows a generic greeting without an order or favourites", () => {
    render(
      <CabinetOverview
        overview={{
          ...overview,
          greetingName: null,
          activeOrder: {
            ...overview.activeOrder!,
            trackingHref: "https://track",
            expectedDelivery: "9 жовтня",
          },
          favorites: [],
        }}
      />
    );

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Вітаємо!");
    expect(screen.getByText(/9 жовтня/)).toBeInTheDocument();
  });

  it("renders a page header with optional text", () => {
    const { rerender } = render(
      <CabinetPageHeader title="Адреси" text="Опис" isTextAlwaysVisible />
    );
    expect(screen.getByText("Опис")).toBeInTheDocument();

    rerender(<CabinetPageHeader title="Адреси" />);
    expect(screen.queryByText("Опис")).not.toBeInTheDocument();
  });
});

describe("cabinet navigation", () => {
  it("highlights the current section and logs out", async () => {
    navigationState.pathname = "/cabinet/orders";
    vi.mocked(logoutAction).mockResolvedValue(undefined);
    const { user } = renderWithProviders(
      <>
        <CabinetSidebar />
        <CabinetMobileNav />
      </>
    );

    expect(screen.getAllByRole("link", { current: "page" }).length).toBeGreaterThan(0);

    await user.click(screen.getAllByRole("button", { name: CABINET_LOGOUT_LABEL })[0]);

    await waitFor(() => expect(mockRouter.replace).toHaveBeenCalledWith("/"));
  });

  it("toasts a failed logout", async () => {
    vi.mocked(logoutAction).mockRejectedValue(new Error("offline"));
    const { user } = renderWithProviders(<CabinetMobileNav />, {
      user: { id: "u", email: null, mobileNumber: "+380501234567", role: null },
    });

    await user.click(screen.getByRole("button", { name: CABINET_LOGOUT_LABEL }));

    await waitFor(() =>
      expect(toastStore.getSnapshot().map((toast) => toast.title)).toContain(
        CABINET_LOGOUT_ERROR_TOAST_TITLE
      )
    );
  });
});

describe("useCabinetPagination", () => {
  it("pushes the requested page", () => {
    const { result } = renderHook(() => useCabinetPagination("/cabinet/orders", "page"));

    act(() => result.current.handlePageChange(2));

    expect(mockRouter.push).toHaveBeenCalledWith("/cabinet/orders?page=2");
  });
});
