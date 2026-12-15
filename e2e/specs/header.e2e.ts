import { HEADER_LOGO_ALT } from "../../app/layouts/header/components/header-logo/constants/header-logo.constants";
import { HEADER_BRAND_NAME } from "../../app/layouts/header/constants/header.constants";
import { E2E_SHOP_ID } from "../constants/e2e.constants";
import { expect, test } from "../fixtures/test";
import { E2E_LOGO_URL, mockShopSettings } from "../mocks/layout.mock";
import { mockHomePage } from "../mocks/products.mock";

test.describe("Header logo", () => {
  test("shows the shop logo from the API in the header", async ({ page, api, capture }) => {
    mockHomePage(api);
    mockShopSettings(api, { logoUrl: E2E_LOGO_URL });

    await page.goto("/");

    const logo = page.getByRole("img", { name: HEADER_LOGO_ALT });

    if (test.info().project.name === "mobile") {
      await expect(logo).toBeHidden();
    } else {
      await expect(logo).toBeVisible();
      // Only the visible desktop header has the banner role; the mobile one is display: none.
      // The logo replaces the brand text; the img alt is not text, so getByText doesn't match it.
      await expect(
        page.getByRole("banner").getByText(HEADER_BRAND_NAME, { exact: true })
      ).toHaveCount(0);
    }
    expect(api.callsTo(`/settings/shops-client/${E2E_SHOP_ID}`)).not.toHaveLength(0);
    await capture("logo-from-api");
  });

  test("keeps the built-in logo when the shop has no logo", async ({ page, api, capture }) => {
    mockHomePage(api);

    await page.goto("/");

    await expect(page.getByRole("img", { name: HEADER_LOGO_ALT })).toHaveCount(0);
    if (test.info().project.name !== "mobile") {
      const banner = page.getByRole("banner");

      await expect(banner.getByText("waves", { exact: true })).toBeVisible();
      await expect(banner.getByText(HEADER_BRAND_NAME, { exact: true })).toBeVisible();
    }
    await capture("logo-fallback");
  });
});
