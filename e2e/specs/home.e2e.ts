import { POPULAR_GRID_TITLE } from "../../app/components/popular-grid/constants/popular-grid.constants";
import { expect, test } from "../fixtures/test";
import { E2E_PRODUCTS, mockHomePage } from "../mocks/products.mock";

test.describe("Home page", () => {
  test("shows the popular products from the API", async ({ page, api, capture }) => {
    mockHomePage(api);

    await page.goto("/");

    await expect(page.getByRole("heading", { name: POPULAR_GRID_TITLE })).toBeVisible();
    for (const product of E2E_PRODUCTS) {
      await expect(page.getByText(product.name).first()).toBeVisible();
    }
    expect(api.callsTo("/catalog/products-client/popular")).not.toHaveLength(0);
    await capture("popular-products");
  });

  test("renders without products when the list is empty", async ({ page, api, capture }) => {
    mockHomePage(api, []);

    await page.goto("/");

    await expect(page.getByRole("heading", { name: POPULAR_GRID_TITLE })).toBeVisible();
    await expect(page.getByText(E2E_PRODUCTS[0].name)).toHaveCount(0);
    await capture("no-products");
  });
});
