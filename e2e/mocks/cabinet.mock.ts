import type { ApiMock } from "../types/e2e.types";

/** GET /user/client/dashboard/:userId for a client with no orders, favorites or address yet. */
export const E2E_EMPTY_DASHBOARD = {
  lastActiveOrders: [],
  ordersCount: 0,
  activeOrdersCount: 0,
  favoriteProductsCount: 0,
  mainShipping: null,
  lastFavoriteProducts: [],
};

/** GET /user/client/profile/:userId. A user who never saved one gets every field as null. */
export const buildE2eProfile = (overrides: object = {}) => ({
  fullName: "Шевченко Олена Петрівна",
  phoneNumber: "+380501234567",
  birthday: null,
  ...overrides,
});

export const mockDashboard = (api: ApiMock, dashboard: object = E2E_EMPTY_DASHBOARD): ApiMock =>
  api.get("/user/client/dashboard/:userId", { body: dashboard });

export const mockProfile = (api: ApiMock, profile: object = buildE2eProfile()): ApiMock =>
  api.get("/user/client/profile/:userId", { body: profile });

/** Every request the cabinet overview (`/cabinet`) makes. */
export const mockCabinetOverview = (
  api: ApiMock,
  dashboard: object = E2E_EMPTY_DASHBOARD,
  profile: object = buildE2eProfile()
): ApiMock => {
  mockDashboard(api, dashboard);

  return mockProfile(api, profile);
};
