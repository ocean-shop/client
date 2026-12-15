import type { ApiMock } from "../types/e2e.types";

/** Product photo on an allow-listed host; the api mock answers it with a 1x1 PNG. */
export const buildE2eImage = (id: string) => ({
  id: `img-${id}`,
  url: `https://res.cloudinary.com/e2e/image/upload/${id}.png`,
  alt: null,
});

/** A simple product as the listing endpoints return it (`Product` in app/shared/products/types). */
export const buildE2eProduct = (overrides: Record<string, unknown> = {}) => {
  const id = String(overrides.id ?? "prod-1");

  return {
    id,
    slug: `${id}-slug`,
    name: "Навушники Ocean Air",
    sku: `SKU-${id}`,
    price: "1299.00",
    oldPrice: null,
    images: [buildE2eImage(id)],
    variations: [],
    ...overrides,
  };
};

export const E2E_PRODUCTS = [
  buildE2eProduct({ id: "prod-1", name: "Навушники Ocean Air", price: "1299.00" }),
  buildE2eProduct({
    id: "prod-2",
    name: "Смарт-годинник Ocean Watch з дуже довгою назвою для перевірки переносу рядка",
    price: "3499.00",
    oldPrice: "3999.00",
  }),
  buildE2eProduct({ id: "prod-3", name: "Повербанк 20000 мАг", price: "899.00" }),
  buildE2eProduct({ id: "prod-4", name: "Колонка Wave Mini", price: "1599.00", images: [] }),
];

/** GET /catalog/products-client/popular: a plain array. */
export const mockPopularProducts = (
  api: ApiMock,
  products: readonly object[] = E2E_PRODUCTS
): ApiMock => api.get("/catalog/products-client/popular", { body: products });

/** GET /catalog/products-client/main-banner: the desktop hero's product, or null for none. */
export const mockMainBannerProduct = (api: ApiMock, product: object | null = null): ApiMock =>
  api.get("/catalog/products-client/main-banner", { body: product });

/** Every request the home page makes on top of the layout. */
export const mockHomePage = (
  api: ApiMock,
  products: readonly object[] = E2E_PRODUCTS,
  mainBannerProduct: object | null = null
): ApiMock => {
  mockPopularProducts(api, products);

  return mockMainBannerProduct(api, mainBannerProduct);
};
