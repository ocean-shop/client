import {
  CABINET_OVERVIEW_FAVORITES_STAT,
  CABINET_OVERVIEW_NAMED_TITLE_PREFIX,
  CABINET_OVERVIEW_ORDERS_STAT,
} from "../../app/(pages)/cabinet/components/cabinet-overview/constants/cabinet-overview.constants";
import { expect, test } from "../fixtures/test";
import { E2E_CLIENT } from "../mocks/auth.mock";
import { mockCabinetOverview } from "../mocks/cabinet.mock";

test.use({ user: E2E_CLIENT });

test.describe("Cabinet overview", () => {
  test("greets the client and shows the empty stats", async ({ page, api, capture }) => {
    mockCabinetOverview(api);

    await page.goto("/cabinet");

    await expect(
      page.getByRole("heading", { name: `${CABINET_OVERVIEW_NAMED_TITLE_PREFIX} Олена` })
    ).toBeVisible();
    await expect(page.getByText(CABINET_OVERVIEW_ORDERS_STAT.emptyValue)).toBeVisible();
    await expect(page.getByText(CABINET_OVERVIEW_FAVORITES_STAT.emptyValue)).toBeVisible();
    // `authFetch` sent the access token from the httpOnly cookie, scoped to this user.
    const [dashboardCall] = api.callsTo(`/user/client/dashboard/${E2E_CLIENT.id}`);
    expect(dashboardCall.query.get("shopId")).toBe("shop-e2e");
    await capture("empty-overview");
  });
});
