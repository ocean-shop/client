/** Port of the dev server Playwright starts; `npm run dev` keeps 3002. */
export const E2E_PORT = 4302;
export const E2E_BASE_URL = `http://localhost:${E2E_PORT}`;

/** Desktop and phone: the storefront has separate header, catalog and cart layouts below `lg`. */
export const E2E_DESKTOP_VIEWPORT = { width: 1440, height: 900 } as const;
export const E2E_MOBILE_VIEWPORT = { width: 390, height: 844 } as const;

/**
 * `API_BASE_URL` of the e2e server. The host doesn't exist: every request to it is answered by the
 * test's `api` mock through Next's test proxy, server-side fetches included.
 */
export const E2E_API_BASE_URL = "http://api.e2e.test";
export const E2E_SHOP_ID = "shop-e2e";

/** Server env of the e2e dev server: fake values only, no secrets. */
export const E2E_SERVER_ENV = {
  E2E_TEST_PROXY: "true",
  API_BASE_URL: E2E_API_BASE_URL,
  SHOP_ID: E2E_SHOP_ID,
  SITE_URL: E2E_BASE_URL,
  NOVA_POSHTA_API_KEY: "e2e",
  UKRPOSHTA_API_TOKEN: "e2e",
  GOOGLE_CLIENT_ID: "",
  FACEBOOK_APP_ID: "",
  NEXT_TELEMETRY_DISABLED: "1",
} as const;

/** Where `capture()` writes screenshots. The agent pipeline points it at .agent/run/screenshots. */
export const E2E_SCREENSHOTS_DIR = process.env.E2E_SCREENSHOTS_DIR ?? "test-results/screenshots";

/** Cookie names from app/shared/auth/constants/auth.constants.ts. */
export const E2E_ACCESS_TOKEN_COOKIE = "access_token";
export const E2E_REFRESH_TOKEN_COOKIE = "client_refresh_token";

/** 1x1 PNG served for every mocked product image. */
export const E2E_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==";

/**
 * Console errors that are expected noise, not bugs. Keep this list short: every other console error
 * or uncaught exception fails the test.
 */
export const E2E_IGNORED_CONSOLE_ERRORS: readonly RegExp[] = [
  // React DevTools suggestion printed by `next dev`.
  /Download the React DevTools/,
];

/**
 * Hidden in screenshots only: the dev-only TanStack Query devtools button, and closed off-canvas
 * dialogs (mobile catalog, nav drawer). Those sit just below the viewport with `translate-y-full`,
 * which a full-page capture would otherwise render under the page.
 */
export const E2E_CAPTURE_HIDDEN_STYLE =
  ".tsqd-parent-container, .tsqd-open-btn-container { display: none !important; }" +
  ` [role="dialog"][aria-hidden="true"] { visibility: hidden !important; }`;
