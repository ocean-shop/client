import { defineConfig, devices } from "@playwright/test";
import {
  E2E_BASE_URL,
  E2E_DESKTOP_VIEWPORT,
  E2E_MOBILE_VIEWPORT,
  E2E_PORT,
  E2E_SERVER_ENV,
} from "./e2e/constants/e2e.constants";

const isCi = Boolean(process.env.CI);
const jsonReportFile = process.env.E2E_REPORT_FILE;

/**
 * Browser tests against the real storefront (`next dev`) with a mocked backend
 * (see e2e/fixtures/api-mock.ts). Next's experimental test proxy hands every server-side fetch
 * to the test that made the page request, so Server Components, server actions and `proxy.ts`
 * all read from the mocks: no backend, database or secrets are needed.
 */
export default defineConfig({
  testDir: "./e2e/specs",
  testMatch: "**/*.e2e.ts",
  outputDir: "test-results/e2e",
  fullyParallel: true,
  forbidOnly: isCi,
  retries: 0,
  workers: isCi ? 2 : undefined,
  // `next dev` compiles each route on its first visit, which can take a while on a cold server.
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: jsonReportFile ? [["list"], ["json", { outputFile: jsonReportFile }]] : [["list"]],
  use: {
    baseURL: E2E_BASE_URL,
    locale: "uk-UA",
    timezoneId: "Europe/Kyiv",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"], viewport: E2E_DESKTOP_VIEWPORT },
    },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], viewport: E2E_MOBILE_VIEWPORT },
    },
  ],
  webServer: {
    command: `npx next dev -p ${E2E_PORT}`,
    url: E2E_BASE_URL,
    reuseExistingServer: !isCi,
    timeout: 180_000,
    env: E2E_SERVER_ENV,
  },
});
