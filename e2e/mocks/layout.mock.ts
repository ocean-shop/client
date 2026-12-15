import type { ApiMock } from "../types/e2e.types";

/** GET /settings/shops-client/:shopId. Every feature off and the default colors. */
export const E2E_SHOP_SETTINGS = {
  useUkrposhta: false,
  usePhoneLogin: false,
  useAutomaticPayment: false,
  useOneClickPurchase: false,
  useCoupons: false,
  colorScheme: {},
  logoUrl: null,
};

/** An allow-listed host, so `next/image` accepts it (answered with a 1×1 PNG). */
export const E2E_LOGO_URL = "https://res.cloudinary.com/e2e/image/upload/logo.png";

/** GET /catalog/categories-client: two parents, one with a child. */
export const E2E_CATEGORIES = [
  { id: "cat-electronics", name: "Електроніка", slug: "electronics", parentId: null },
  { id: "cat-phones", name: "Смартфони", slug: "phones", parentId: "cat-electronics" },
  { id: "cat-house", name: "Дім", slug: "house", parentId: null },
];

export const mockShopSettings = (api: ApiMock, overrides: object = {}): ApiMock =>
  api.get("/settings/shops-client/:shopId", { body: { ...E2E_SHOP_SETTINGS, ...overrides } });

export const mockCategories = (api: ApiMock, items: readonly object[] = E2E_CATEGORIES): ApiMock =>
  api.get("/catalog/categories-client", { body: { items } });

/**
 * Editable page copy (`GET /content/pages-client/:shopId/:key`). An empty document makes every
 * page render its built-in copy from `constants/`, which the tests assert against.
 */
export const mockPageContent = (api: ApiMock, documents: Record<string, object> = {}): ApiMock =>
  api.get("/content/pages-client/:shopId/:key", ({ params }) => ({
    body: documents[params.key] ?? {},
  }));

/**
 * Requests the root layout (header, footer, tab bar) makes on every page.
 * Installed for every test; override any of them in a test when needed.
 */
export const mockLayout = (api: ApiMock): ApiMock => {
  mockShopSettings(api);
  mockCategories(api);

  return mockPageContent(api);
};
