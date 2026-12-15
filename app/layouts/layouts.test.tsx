import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cartStore } from "@/app/shared/cart/cart-store";
import { getCatalogCategoryTreeHelper } from "@/app/shared/catalog-categories/helpers/get-catalog-category-tree";
import type { CatalogCategoryTree } from "@/app/shared/catalog-categories/types/catalog-categories.types";
import { getPageContent } from "@/app/shared/page-content/api/get-page-content";
import type { PageContentParser } from "@/app/shared/page-content/types/page-content.types";
import { searchProductsAction } from "@/app/shared/products/actions/search-products";
import type { ProductSearchItem } from "@/app/shared/products/types/products.types";
import { getShopSettings } from "@/app/shared/shop-settings/api/get-shop-settings";
import { SHOP_SETTINGS_FALLBACK } from "@/app/shared/shop-settings/constants/shop-settings.constants";
import { buildCartItem, buildCategory, VARIATION_ID } from "@/test/fixtures/products";
import { mockRouter, navigationState } from "@/test/mocks/next-navigation";
import { ALL_SHOP_FEATURES, renderWithProviders } from "@/test/utils/render";
import { resolveAsyncTree } from "@/test/utils/resolve-async-tree";
import { BottomTabBar } from "./bottom-tab-bar/bottom-tab-bar";
import { getBottomTabBarActiveItemsHelper } from "./bottom-tab-bar/helpers/get-bottom-tab-bar-active-items";
import { Footer } from "./footer/footer";
import { HEADER_LOGO_ALT } from "./header/components/header-logo/constants/header-logo.constants";
import { HeaderSearch } from "./header/components/header-search/header-search";
import { HEADER_BRAND_NAME } from "./header/constants/header.constants";
import { Header } from "./header/header";
import { LazyCartModal } from "./lazy-cart-modal/lazy-cart-modal";

vi.mock("@/app/shared/products/actions/search-products", () => ({
  searchProductsAction: vi.fn(),
}));
vi.mock("@/app/shared/catalog-categories/helpers/get-catalog-category-tree", () => ({
  getCatalogCategoryTreeHelper: vi.fn(),
}));
vi.mock("@/app/shared/shop-settings/api/get-shop-settings", () => ({
  getShopSettings: vi.fn(),
}));
vi.mock("@/app/shared/page-content/api/get-page-content", () => ({
  getPageContent: vi.fn(),
}));

const CATEGORIES: CatalogCategoryTree[] = [
  {
    ...buildCategory(),
    subs: [buildCategory({ id: "cat-1-1", name: "Смартфони", slug: "phones", parentId: "cat-1" })],
  },
  {
    ...buildCategory({ id: "cat-2", name: "Дім", slug: "home" }),
    subs: [buildCategory({ id: "cat-2-1", name: "Посуд", slug: "dishes", parentId: "cat-2" })],
  },
  { ...buildCategory({ id: "cat-3", name: "Акції", slug: "sale" }), subs: [] },
];

const SITE_CONTENT = { phone: "0 800 000 001", footerDescription: "Опис магазину" };

const searchItem = (overrides: Partial<ProductSearchItem> = {}): ProductSearchItem => ({
  id: "p1",
  slug: "sea-salt",
  name: "Морська сіль",
  price: "200.00",
  oldPrice: "250.00",
  image: "https://cdn.test/salt.jpg",
  ...overrides,
});

const fillCart = () => {
  const input = buildCartItem();

  cartStore.add(input, 2);
  cartStore.add({ ...input, id: VARIATION_ID, variationLabel: "500 мл", image: null }, 1);
};

const renderHeader = async () => renderWithProviders(<>{await resolveAsyncTree(<Header />)}</>);

beforeEach(() => {
  vi.mocked(searchProductsAction).mockReset();
  vi.mocked(getCatalogCategoryTreeHelper).mockResolvedValue(CATEGORIES);
  vi.mocked(getShopSettings).mockResolvedValue(SHOP_SETTINGS_FALLBACK);
  vi.mocked(getPageContent).mockImplementation(async (_key, parse) =>
    (parse as PageContentParser<unknown>)(SITE_CONTENT)
  );
});

afterEach(() => {
  cartStore.clear();
  cartStore.close();
});

describe("HeaderSearch", () => {
  it("suggests products for the typed term and clears the field on picking one", async () => {
    vi.mocked(searchProductsAction).mockResolvedValue({
      total: 2,
      items: [searchItem(), searchItem({ id: "p2", name: "Сіль", oldPrice: null, image: null })],
    });
    const { user } = renderWithProviders(<HeaderSearch variant="desktop" />);
    const input = screen.getByRole("textbox", { name: "Пошук товарів" });

    await user.type(input, "сіль");

    expect(await screen.findByRole("link", { name: /Морська сіль/ })).toBeInTheDocument();
    expect(screen.getByText("Знайдено 2")).toBeInTheDocument();
    expect(searchProductsAction).toHaveBeenCalledWith("сіль");
    expect(
      screen.getByRole("link", { name: "Усі результати за запитом «сіль»" })
    ).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: /Морська сіль/ }));

    expect(input).toHaveValue("");
    expect(screen.queryByText("Товари")).not.toBeInTheDocument();
  });

  it("says when nothing matches and hides the listing link", async () => {
    vi.mocked(searchProductsAction).mockResolvedValue({ total: 0, items: [] });
    const { user } = renderWithProviders(<HeaderSearch variant="mobile" />);

    await user.type(screen.getByRole("textbox"), "ццц");

    expect(await screen.findByText("Нічого не знайдено за запитом «ццц»")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Усі результати" })).not.toBeInTheDocument();
  });

  it("opens the full listing on submit, but not for a too short term", async () => {
    vi.mocked(searchProductsAction).mockResolvedValue({ total: 1, items: [searchItem()] });
    const { user } = renderWithProviders(<HeaderSearch variant="mobile" />);
    const input = screen.getByRole("textbox");

    await user.type(input, "с{Enter}");
    expect(mockRouter.push).not.toHaveBeenCalled();

    await user.type(input, "і");
    expect(await screen.findByRole("link", { name: "Усі результати" })).toBeInTheDocument();
    await user.type(input, "{Enter}");

    expect(mockRouter.push).toHaveBeenCalledWith(expect.stringContaining("%D1%81%D1%96"));
    expect(input).toHaveValue("");
  });

  it("dismisses the panel on Escape or an outside click and reopens it on focus", async () => {
    vi.mocked(searchProductsAction).mockResolvedValue({ total: 1, items: [searchItem()] });
    const { user } = renderWithProviders(<HeaderSearch variant="desktop" />);
    const input = screen.getByRole("textbox");

    await user.type(input, "сіль");
    expect(await screen.findByText("Товари")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByText("Товари")).not.toBeInTheDocument();

    fireEvent.focus(input);
    expect(screen.getByText("Товари")).toBeInTheDocument();

    fireEvent.pointerDown(document.body);
    expect(screen.queryByText("Товари")).not.toBeInTheDocument();
  });
});

describe("Header logo", () => {
  const LOGO_URL = "https://res.cloudinary.com/shop/image/upload/logo.png";

  it("shows only the API logo image, without the built-in tile or the brand text", async () => {
    vi.mocked(getShopSettings).mockResolvedValue({ ...SHOP_SETTINGS_FALLBACK, logoUrl: LOGO_URL });
    await renderHeader();

    const logo = screen.getByRole("img", { name: HEADER_LOGO_ALT });

    expect(logo).toHaveAttribute("src", LOGO_URL);
    expect(screen.queryByText("waves")).not.toBeInTheDocument();
    expect(screen.queryByText(HEADER_BRAND_NAME, { selector: "header span" })).toBeNull();
    expect(logo.closest("a")).toHaveAttribute("href", "/");
  });

  it("keeps the built-in logo and brand text when logoUrl is null", async () => {
    await renderHeader();

    expect(screen.getByText("waves")).toBeInTheDocument();
    expect(screen.getByText(HEADER_BRAND_NAME, { selector: "header span" })).toBeInTheDocument();
    expect(screen.queryByRole("img", { name: HEADER_LOGO_ALT })).not.toBeInTheDocument();
  });
});

describe("Header", () => {
  it("renders categories, the cart button and the catalog panel", async () => {
    fillCart();
    const { user } = await renderHeader();

    expect(screen.getAllByRole("link", { name: "Дім" })).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: /Кошик/ }));
    expect(cartStore.getIsOpen()).toBe(true);

    await user.click(screen.getByRole("button", { name: /Каталог/ }));
    expect(screen.getByRole("link", { name: "Смартфони" })).toBeInTheDocument();

    await user.click(screen.getByText("Дім", { selector: "span" }));
    expect(screen.getByRole("link", { name: "Посуд" })).toBeInTheDocument();

    await user.click(screen.getByRole("link", { name: "Посуд" }));
    expect(screen.queryByRole("link", { name: "Посуд" })).not.toBeInTheDocument();

    const navSaleLinks = screen.getAllByRole("link", { name: "Акції" });
    await user.click(screen.getByRole("button", { name: /Каталог/ }));
    const panelSaleLink = screen
      .getAllByRole("link", { name: "Акції" })
      .find((link) => !navSaleLinks.includes(link));
    await user.click(panelSaleLink!);
    expect(screen.queryByRole("link", { name: "Смартфони" })).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /Каталог/ }));
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("link", { name: "Смартфони" })).not.toBeInTheDocument();
  });

  it("opens the mobile menu with its shortcuts and support contacts", async () => {
    fillCart();
    const { user } = await renderHeader();

    await user.click(screen.getByRole("button", { name: "Відкрити меню" }));
    const drawer = await screen.findByRole("dialog");

    expect(within(drawer).getByText("0 800 000 001")).toBeInTheDocument();

    await user.click(within(drawer).getByRole("link", { name: "Контакти" }));
    expect(drawer).toHaveAttribute("aria-hidden", "true");

    await user.click(screen.getByRole("button", { name: "Відкрити меню" }));
    await user.click(within(drawer).getByRole("button", { name: /Кошик/ }));
    expect(cartStore.getIsOpen()).toBe(true);
    expect(drawer).toHaveAttribute("aria-hidden", "true");

    await user.click(screen.getByRole("button", { name: "Відкрити меню" }));
    await user.click(within(drawer).getByRole("link", { name: "Обране" }));
    expect(drawer).toHaveAttribute("aria-hidden", "true");

    await user.click(screen.getByRole("button", { name: "Відкрити меню" }));
    await user.click(within(drawer).getByRole("button", { name: "Закрити меню" }));
    expect(drawer).toHaveAttribute("aria-hidden", "true");
  });

  it("leaves out the catalog panel without categories", async () => {
    vi.mocked(getCatalogCategoryTreeHelper).mockResolvedValue([]);
    await renderHeader();

    expect(screen.queryByRole("button", { name: /Каталог/ })).not.toBeInTheDocument();
  });
});

describe("Footer", () => {
  it("shows the shop's copy and the payment methods it accepts", async () => {
    const { rerender } = renderWithProviders(
      <>{await resolveAsyncTree(<Footer features={ALL_SHOP_FEATURES} />)}</>
    );

    expect(screen.getByText("Опис магазину")).toBeInTheDocument();
    expect(screen.getByText("0 800 000 001")).toBeInTheDocument();
    expect(screen.getByText("VISA · Mastercard · Apple Pay · Google Pay")).toBeInTheDocument();

    rerender(
      <>
        {await resolveAsyncTree(
          <Footer features={{ ...ALL_SHOP_FEATURES, isAutomaticPaymentEnabled: false }} />
        )}
      </>
    );

    expect(screen.getByText("VISA · Mastercard")).toBeInTheDocument();
  });
});

describe("BottomTabBar", () => {
  it("navigates from its tabs and opens the cart", async () => {
    fillCart();
    const { user } = renderWithProviders(<BottomTabBar categories={CATEGORIES} />);

    await user.click(screen.getByRole("button", { name: "Головна" }));
    expect(mockRouter.push).toHaveBeenLastCalledWith("/");

    await user.click(screen.getByRole("button", { name: "Обране" }));
    expect(mockRouter.push).toHaveBeenLastCalledWith("/cabinet/favorites");

    await user.click(screen.getByRole("button", { name: "Кабінет" }));
    expect(mockRouter.push).toHaveBeenLastCalledWith("/cabinet");

    await user.click(screen.getByRole("button", { name: /Кошик/ }));
    expect(cartStore.getIsOpen()).toBe(true);
    expect(screen.getByRole("button", { name: /Кошик/ }).className).toContain("text-accent");
  });

  it("opens the mobile catalog and switches its category", async () => {
    const { user } = renderWithProviders(<BottomTabBar categories={CATEGORIES} />);

    await user.click(screen.getByRole("button", { name: "Каталог" }));
    const panel = await screen.findByRole("dialog");

    await waitFor(() => expect(panel).toHaveAttribute("aria-hidden", "false"));
    expect(within(panel).getByRole("link", { name: "Смартфони" })).toBeInTheDocument();

    await user.click(within(panel).getByText("Дім"));
    await user.click(within(panel).getByRole("link", { name: "Посуд" }));
    expect(panel).toHaveAttribute("aria-hidden", "true");

    await user.click(screen.getByRole("button", { name: "Каталог" }));
    await user.click(within(panel).getByRole("button", { name: "Закрити каталог" }));
    expect(panel).toHaveAttribute("aria-hidden", "true");
  });

  it("renders no catalog panel without categories", async () => {
    const { user } = renderWithProviders(<BottomTabBar categories={[]} />);

    await user.click(screen.getByRole("button", { name: "Каталог" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("highlights the tab of the current page", () => {
    const closed = { isCatalogOpen: false, isCartOpen: false };

    expect(getBottomTabBarActiveItemsHelper({ pathname: "/", ...closed }).home).toBe(true);
    expect(
      getBottomTabBarActiveItemsHelper({ pathname: "/", isCatalogOpen: true, isCartOpen: false })
    ).toMatchObject({ home: false, catalog: true });
    expect(getBottomTabBarActiveItemsHelper({ pathname: "/login", ...closed }).account).toBe(true);
    expect(
      getBottomTabBarActiveItemsHelper({ pathname: "/cabinet/orders", ...closed }).account
    ).toBe(true);
    expect(
      getBottomTabBarActiveItemsHelper({ pathname: "/cabinet/favorites", ...closed })
    ).toMatchObject({ favorites: true, account: false });
    expect(getBottomTabBarActiveItemsHelper({ pathname: "/catalog", ...closed })).toEqual({
      home: false,
      catalog: false,
      cart: false,
      favorites: false,
      account: false,
    });
  });

  it("reads the current path", () => {
    navigationState.pathname = "/cabinet";
    renderWithProviders(<BottomTabBar categories={CATEGORIES} />);

    expect(screen.getByRole("button", { name: "Кабінет" }).className).toContain("text-accent");
  });
});

describe("CartModal", () => {
  it("lists the cart, changes quantities and goes to checkout", async () => {
    fillCart();
    cartStore.open();
    const { user } = renderWithProviders(<LazyCartModal />);
    const modal = await screen.findByRole("dialog", { name: "Кошик" });

    expect(within(modal).getByText("500 мл")).toBeInTheDocument();
    expect(within(modal).getAllByText("−20%", { exact: false })).toHaveLength(2);

    await user.click(within(modal).getAllByRole("button", { name: "Збільшити кількість" })[0]);
    expect(cartStore.getItems()[0].quantity).toBe(3);

    await user.click(within(modal).getAllByRole("button", { name: "Видалити з кошика" })[1]);
    expect(cartStore.getItems()).toHaveLength(1);

    await user.click(within(modal).getByRole("button", { name: /Оформити замовлення/ }));
    expect(mockRouter.push).toHaveBeenCalledWith("/checkout");
    expect(cartStore.getIsOpen()).toBe(false);
  });

  it("shows the code of a line without a variation and closes on navigating", async () => {
    const input = buildCartItem({
      oldPrice: null,
      productSlug: undefined,
    });
    cartStore.add(input, 1);
    cartStore.open();
    const { user } = renderWithProviders(<LazyCartModal />);
    const modal = await screen.findByRole("dialog", { name: "Кошик" });

    expect(within(modal).getByText("Код: SKU-1")).toBeInTheDocument();

    await user.click(within(modal).getAllByRole("link", { name: "Морська сіль" })[1]);
    expect(cartStore.getIsOpen()).toBe(false);
  });

  it("says the cart is empty and keeps checkout disabled", async () => {
    cartStore.open();
    const { user } = renderWithProviders(<LazyCartModal />);
    const modal = await screen.findByRole("dialog", { name: "Кошик" });

    expect(within(modal).getByText("Кошик порожній")).toBeInTheDocument();
    expect(within(modal).getByRole("button", { name: /Оформити замовлення/ })).toBeDisabled();

    await user.click(within(modal).getByRole("button", { name: "Продовжити покупки" }));
    expect(cartStore.getIsOpen()).toBe(false);
  });
});
