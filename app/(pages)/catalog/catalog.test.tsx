import { act, screen, waitFor, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { navigationProgressStore } from "@/app/core/navigation-progress/navigation-progress-store";
import { buildCategory, buildProduct } from "@/test/fixtures/products";
import { mockRouter, navigationState, NavigationSignal } from "@/test/mocks/next-navigation";
import { emptyResponse, jsonResponse } from "@/test/utils/mock-fetch";
import { renderWithProviders } from "@/test/utils/render";
import { resolveAsyncTree } from "@/test/utils/resolve-async-tree";
import CatalogPage, { generateMetadata } from "./[categoryName]/page";
import { CatalogCategoryFilter } from "./components/catalog-filters/components/catalog-category-filter/catalog-category-filter";
import { buildCatalogCategoryRowsHelper } from "./components/catalog-filters/components/catalog-category-filter/helpers/build-catalog-category-rows";
import { mapCatalogFiltersToGroupsHelper } from "./components/catalog-filters/helpers/map-catalog-filters-to-groups";
import { parsePriceInputHelper } from "./components/catalog-filters/helpers/parse-price-input";
import { CatalogSkeleton } from "./components/catalog-skeleton/catalog-skeleton";
import CatalogSearchPage from "./search/page";

const ROOT = buildCategory();
const CHILD = buildCategory({ id: "cat-2", name: "Телефони", slug: "phones", parentId: "cat-1" });
const FILTERS = [
  { name: "Колір", values: ["Червоний", "Синій", "Зелений", "Жовтий", "Білий"] },
  { name: "Розмір", values: ["S"] },
];
const PRODUCT_LIST = {
  items: [buildProduct()],
  total: 24,
  page: 1,
  limit: 20,
  totalPages: 2,
};
const SEARCH_CATEGORIES = [
  { id: "s-1", name: "Сіль", slug: "salt", parentId: null },
  { id: "s-2", name: "Морська", slug: "sea", parentId: "s-1" },
];

type Routes = { products?: unknown; search?: unknown; subCategories?: unknown };

/** Answers each backend endpoint the catalog touches with its own fixture. */
const stubCatalogApi = ({
  products = PRODUCT_LIST,
  search = { ...PRODUCT_LIST, filters: FILTERS, categories: SEARCH_CATEGORIES },
  subCategories = [],
}: Routes = {}) => {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);

    if (url.includes("/sub-categories/")) return jsonResponse(subCategories);
    if (url.includes("/categories-client")) return jsonResponse({ items: [ROOT, CHILD] });
    if (url.includes("/filters/by-category/")) return jsonResponse(FILTERS);
    if (url.includes("/by-category/")) return jsonResponse(products);
    if (url.includes("/by-search")) return jsonResponse(search);

    return emptyResponse(404);
  });

  vi.stubGlobal("fetch", fetchMock);

  return fetchMock;
};

const renderCategoryPage = async (
  categoryName: string,
  searchParams: Record<string, string> = {}
) => {
  const page = await CatalogPage({
    params: Promise.resolve({ categoryName }),
    searchParams: Promise.resolve(searchParams),
  } as PageProps<"/catalog/[categoryName]">);

  return renderWithProviders(<>{await resolveAsyncTree(page)}</>);
};

const renderSearchPage = async (searchParams: Record<string, string>) => {
  const page = await CatalogSearchPage({
    params: Promise.resolve({}),
    searchParams: Promise.resolve(searchParams),
  } as PageProps<"/catalog/search">);

  return renderWithProviders(<>{await resolveAsyncTree(page)}</>);
};

const getFiltersSheet = () =>
  screen
    .getByRole("button", { name: "Закрити фільтри", hidden: true })
    .closest("[role=dialog]") as HTMLElement;

const lastPushedUrl = () => String(mockRouter.push.mock.calls.at(-1)?.[0]);

beforeEach(() => {
  navigationState.pathname = "/catalog/electronics";
});

describe("catalog helpers", () => {
  it("parses price inputs", () => {
    expect(parsePriceInputHelper(" ")).toBeUndefined();
    expect(parsePriceInputHelper("-5")).toBeUndefined();
    expect(parsePriceInputHelper("abc")).toBeUndefined();
    expect(parsePriceInputHelper(" 150 ")).toBe(150);
  });

  it("maps filters to groups", () => {
    expect(mapCatalogFiltersToGroupsHelper([{ name: "Колір", values: ["Синій"] }])).toEqual([
      {
        id: "Колір",
        name: "Колір",
        title: "Колір",
        options: [{ id: "Колір-Синій", value: "Синій", label: "Синій" }],
      },
    ]);
  });

  it("builds the category tree rows, surviving cycles and broken parents", () => {
    expect(
      buildCatalogCategoryRowsHelper([
        { id: "a", name: "A", slug: "a", parentId: null },
        { id: "b", name: "B", slug: "b", parentId: "a" },
        { id: "c", name: "C", slug: "c", parentId: "missing" },
        { id: "x", name: "X", slug: "x", parentId: "y" },
        { id: "y", name: "Y", slug: "y", parentId: "x" },
      ])
    ).toEqual([
      { id: "a", label: "A", depth: 0 },
      { id: "b", label: "B", depth: 1 },
      { id: "c", label: "C", depth: 0 },
      { id: "x", label: "X", depth: 0 },
      { id: "y", label: "Y", depth: 0 },
    ]);
  });
});

describe("catalog category page", () => {
  it("builds metadata for a known category and nothing for an unknown one", async () => {
    stubCatalogApi();

    const metadata = await generateMetadata({
      params: Promise.resolve({ categoryName: "phones" }),
    } as PageProps<"/catalog/[categoryName]">);
    const missing = await generateMetadata({
      params: Promise.resolve({ categoryName: "nope" }),
    } as PageProps<"/catalog/[categoryName]">);

    expect(JSON.stringify(metadata.title)).toContain("Телефони");
    expect(missing).toEqual({});
  });

  it("calls notFound for an unknown category", async () => {
    stubCatalogApi();

    await expect(renderCategoryPage("nope")).rejects.toBeInstanceOf(NavigationSignal);
  });

  it("renders the listing with breadcrumbs, sub categories and filters", async () => {
    stubCatalogApi({ subCategories: [CHILD] });

    await renderCategoryPage("electronics");

    expect(screen.getByRole("heading", { level: 1, name: "Електроніка" })).toBeInTheDocument();
    expect(screen.getAllByText("24 товари").length).toBeGreaterThan(0);
    expect(screen.getByRole("link", { name: /Телефони/ })).toHaveAttribute(
      "href",
      "/catalog/phones"
    );
    expect(screen.getAllByText("Морська сіль").length).toBeGreaterThan(0);
    expect(screen.queryByText("Скинути фільтри")).not.toBeInTheDocument();
  });

  it("shows ancestors in the breadcrumbs and a no-matches message for active filters", async () => {
    stubCatalogApi({ products: { ...PRODUCT_LIST, items: [], total: 0, totalPages: 0 } });
    navigationState.pathname = "/catalog/phones";

    await renderCategoryPage("phones", { available: "true" });

    expect(screen.getByRole("link", { name: "Електроніка" })).toHaveAttribute(
      "href",
      "/catalog/electronics"
    );
    expect(screen.getAllByText(/За обраними фільтрами товарів не знайдено/).length).toBe(1);
  });

  it("applies desktop filters, price, availability, reset, sort and pagination to the URL", async () => {
    stubCatalogApi();
    const { user } = await renderCategoryPage("electronics", { priceFrom: "10" });
    const panel = screen.getAllByText("Ціна, ₴")[1].closest("div.hidden") as HTMLElement;
    const desktop = within(panel.parentElement as HTMLElement);

    await user.click(desktop.getAllByText("Червоний")[0]);
    expect(lastPushedUrl()).toBe(
      "/catalog/electronics?attributes=%D0%9A%D0%BE%D0%BB%D1%96%D1%80%3A%D0%A7%D0%B5%D1%80%D0%B2%D0%BE%D0%BD%D0%B8%D0%B9&priceFrom=10"
    );

    await user.click(desktop.getByText("Показати ще"));
    expect(desktop.getByText("Білий")).toBeInTheDocument();

    await user.click(desktop.getByRole("button", { name: "Розмір" }));
    expect(desktop.queryByText("S")).not.toBeInTheDocument();

    const [fromInput, toInput] = desktop.getAllByRole("spinbutton");
    await user.clear(fromInput);
    await user.type(toInput, "500");
    await user.click(desktop.getByRole("button", { name: "Застосувати" }));
    expect(lastPushedUrl()).toBe("/catalog/electronics?priceTo=500");

    await user.click(desktop.getByText("Тільки в наявності"));
    expect(lastPushedUrl()).toBe("/catalog/electronics?priceFrom=10&available=true");

    await user.click(desktop.getByRole("button", { name: "Скинути фільтри" }));
    expect(lastPushedUrl()).toBe("/catalog/electronics");

    await user.click(screen.getByRole("button", { name: /За популярністю/ }));
    await user.click(screen.getByRole("button", { name: /Новинки/ }));
    expect(lastPushedUrl()).toBe("/catalog/electronics?priceFrom=10&sort=new");

    await user.click(screen.getByRole("button", { name: "2" }));
    expect(lastPushedUrl()).toBe("/catalog/electronics?priceFrom=10&page=2");
  });

  it("swaps the grid for skeletons while a navigation is pending", async () => {
    stubCatalogApi();
    await renderCategoryPage("electronics");

    act(() => navigationProgressStore.start());
    expect(screen.queryAllByText("Морська сіль")).toHaveLength(0);

    act(() => navigationProgressStore.end());
    expect(screen.getAllByText("Морська сіль").length).toBeGreaterThan(0);
  });
});

describe("catalog toolbar sheets", () => {
  it("picks a sort from the sort sheet", async () => {
    stubCatalogApi();
    const { user } = await renderCategoryPage("electronics");

    await user.click(screen.getByRole("button", { name: "Сортування" }));
    const sheet = screen.getByRole("dialog", { name: "Сортування" });
    await user.click(within(sheet).getByRole("button", { name: /Спочатку дешевші/ }));

    expect(lastPushedUrl()).toBe("/catalog/electronics?sort=cheaper");
  });

  it("drafts filters in the sheet, counts them live and applies on demand", async () => {
    const fetchMock = stubCatalogApi();
    const { user } = await renderCategoryPage("electronics");
    const sheet = getFiltersSheet();

    expect(sheet).toHaveAttribute("aria-hidden", "true");

    await user.click(screen.getByRole("button", { name: /^Фільтри/ }));
    expect(sheet).toHaveAttribute("aria-hidden", "false");

    const draft = within(sheet);
    await user.click(draft.getByText("Синій"));
    await user.type(draft.getAllByRole("spinbutton")[0], "20");
    await user.click(draft.getByText("Тільки в наявності"));

    await waitFor(() =>
      expect(fetchMock.mock.calls.some(([input]) => String(input).includes("limit=1"))).toBeTruthy()
    );
    expect(mockRouter.push).not.toHaveBeenCalled();

    await user.click(draft.getByRole("button", { name: /^Показати \d/ }));
    expect(lastPushedUrl()).toBe(
      "/catalog/electronics?attributes=%D0%9A%D0%BE%D0%BB%D1%96%D1%80%3A%D0%A1%D0%B8%D0%BD%D1%96%D0%B9&priceFrom=20&available=true"
    );
    expect(sheet).toHaveAttribute("aria-hidden", "true");
  });

  it("resets the draft and closes the sheet", async () => {
    stubCatalogApi();
    const { user } = await renderCategoryPage("electronics", { available: "true" });

    await user.click(screen.getByRole("button", { name: /^Фільтри/ }));
    const sheet = getFiltersSheet();
    const draft = within(sheet);
    const availability = draft.getByRole("checkbox", { name: /Тільки в наявності/ });

    expect(availability).toBeChecked();
    await user.click(draft.getAllByRole("button", { name: "Скинути" })[0]);
    expect(availability).not.toBeChecked();

    await user.click(draft.getByRole("button", { name: "Закрити фільтри" }));
    expect(sheet).toHaveAttribute("aria-hidden", "true");
    expect(mockRouter.push).not.toHaveBeenCalled();
  });
});

describe("catalog search page", () => {
  beforeEach(() => {
    navigationState.pathname = "/catalog/search";
  });

  it("redirects home without a term", async () => {
    stubCatalogApi();

    await expect(renderSearchPage({})).rejects.toMatchObject({ kind: "redirect", url: "/" });
  });

  it("renders results with the category filter", async () => {
    stubCatalogApi();
    const { user } = await renderSearchPage({ query: "сіль" });

    expect(
      screen.getByRole("heading", { level: 1, name: "Результати за «сіль»" })
    ).toBeInTheDocument();

    const panel = screen.getAllByText("Категорії")[1].closest("div.hidden") as HTMLElement;
    await user.click(within(panel).getByText("Морська"));

    expect(lastPushedUrl()).toBe("/catalog/search?query=%D1%81%D1%96%D0%BB%D1%8C&categoryIds=s-2");
  });

  it("hides the controls when nothing matched without filters", async () => {
    stubCatalogApi({
      search: { items: [], total: 0, page: 1, limit: 20, totalPages: 0 },
    });

    await renderSearchPage({ query: "кит" });

    expect(screen.getByText(/Нічого не знайдено за запитом «кит»/)).toBeInTheDocument();
    expect(screen.queryByText("Сортувати")).not.toBeInTheDocument();
    expect(screen.queryByText("Фільтри")).not.toBeInTheDocument();
  });

  it("keeps the controls when filters narrowed the results to nothing", async () => {
    stubCatalogApi({
      search: { items: [], total: 0, page: 1, limit: 20, totalPages: 0 },
    });

    await renderSearchPage({ query: "кит", available: "true" });

    expect(screen.getByText(/За обраними фільтрами/)).toBeInTheDocument();
    expect(screen.getByText("Сортувати")).toBeInTheDocument();
  });
});

describe("catalog category filter", () => {
  it("expands and collapses a long list", async () => {
    const categories = Array.from({ length: 14 }, (_, index) => ({
      id: `c-${index}`,
      name: `Категорія ${index}`,
      slug: `c-${index}`,
      parentId: null,
    }));
    const onToggle = vi.fn();
    const { user } = renderWithProviders(
      <CatalogCategoryFilter
        variant="sheet"
        categories={categories}
        selectedIds={["c-0"]}
        onToggle={onToggle}
      />
    );

    expect(screen.queryByText("Категорія 13")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Показати ще" }));
    expect(screen.getByText("Категорія 13")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Згорнути" }));
    expect(screen.queryByText("Категорія 13")).not.toBeInTheDocument();

    await user.click(screen.getByText("Категорія 1"));
    expect(onToggle).toHaveBeenCalledWith("c-1");
  });

  it("renders nothing without categories", () => {
    const { container } = renderWithProviders(
      <CatalogCategoryFilter variant="card" categories={[]} selectedIds={[]} onToggle={vi.fn()} />
    );

    expect(container).toBeEmptyDOMElement();
  });

  it("renders the skeleton", () => {
    const { container } = renderWithProviders(<CatalogSkeleton />);

    expect(container.querySelectorAll(".animate-pulse").length).toBeGreaterThan(0);
  });
});
