import { LOGIN_IDENTIFIER_ERRORS } from "../../app/(pages)/login/components/login-view/constants/login-view.constants";
import { LOGIN_CODE_STEP_TITLE } from "../../app/(pages)/login/components/login-view/components/login-code-step/constants/login-code-step.constants";
import {
  LOGIN_IDENTIFIER_STEP_LABELS,
  LOGIN_IDENTIFIER_STEP_SUBMIT_LABEL,
  LOGIN_IDENTIFIER_STEP_TITLE,
} from "../../app/(pages)/login/components/login-view/components/login-identifier-step/constants/login-identifier-step.constants";
import { E2E_SHOP_ID } from "../constants/e2e.constants";
import { expect, test } from "../fixtures/test";

const REQUEST_OTP_PATH = "/user/auth/client/request-otp";

test.describe("Login page", () => {
  test("sends a code to the email and shows the code step", async ({ page, api, capture }) => {
    api.post(REQUEST_OTP_PATH, { status: 201, body: { message: "ok" } });

    await page.goto("/login");

    await expect(page.getByRole("heading", { name: LOGIN_IDENTIFIER_STEP_TITLE })).toBeVisible();
    await capture("identifier-step");

    await page.getByLabel(LOGIN_IDENTIFIER_STEP_LABELS.email).fill("client@e2e.test");
    await page.getByRole("button", { name: LOGIN_IDENTIFIER_STEP_SUBMIT_LABEL }).click();

    await expect(page.getByText(LOGIN_CODE_STEP_TITLE)).toBeVisible();
    // Sent by a server action: the request never left the Next server, yet the mock saw it.
    expect(api.callsTo(REQUEST_OTP_PATH, "POST").map((call) => call.body)).toEqual([
      { login: "client@e2e.test", shopId: E2E_SHOP_ID },
    ]);
    await capture("code-step");
  });

  test("rejects an invalid email without calling the API", async ({ page, api, capture }) => {
    await page.goto("/login");

    await page.getByLabel(LOGIN_IDENTIFIER_STEP_LABELS.email).fill("not-an-email");
    await page.getByRole("button", { name: LOGIN_IDENTIFIER_STEP_SUBMIT_LABEL }).click();

    await expect(page.getByText(LOGIN_IDENTIFIER_ERRORS.email)).toBeVisible();
    expect(api.callsTo(REQUEST_OTP_PATH)).toHaveLength(0);
    await capture("invalid-email");
  });

  test("sends a guest from the cabinet to the login page", async ({ page }) => {
    await page.goto("/cabinet");

    await expect(page).toHaveURL(/\/login\?redirect=%2Fcabinet$/);
    await expect(page.getByRole("heading", { name: LOGIN_IDENTIFIER_STEP_TITLE })).toBeVisible();
  });
});
