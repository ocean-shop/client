import type { BrowserContext } from "@playwright/test";
import {
  E2E_ACCESS_TOKEN_COOKIE,
  E2E_BASE_URL,
  E2E_REFRESH_TOKEN_COOKIE,
} from "../constants/e2e.constants";
import type { E2eUser } from "../types/e2e.types";

export const E2E_CLIENT: E2eUser = {
  id: "e2e-client",
  email: "client@e2e.test",
  mobileNumber: null,
};

const base64Url = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");

/** A well-formed but unsigned JWT: the storefront only decodes it, the mocked API never checks it. */
export const buildAccessToken = (user: E2eUser) =>
  [
    base64Url({ alg: "none", typ: "JWT" }),
    base64Url({
      sub: user.id,
      email: user.email,
      mobileNumber: user.mobileNumber,
      exp: 4_102_444_800,
    }),
    "e2e",
  ].join(".");

/**
 * Signs the browser in the way the storefront does after OTP: both tokens as httpOnly cookies.
 * With the access cookie present `proxy.ts` never refreshes, so no refresh mock is needed.
 */
export const signIn = async (context: BrowserContext, user: E2eUser) => {
  await context.addCookies([
    {
      name: E2E_ACCESS_TOKEN_COOKIE,
      value: buildAccessToken(user),
      url: E2E_BASE_URL,
      httpOnly: true,
    },
    { name: E2E_REFRESH_TOKEN_COOKIE, value: "e2e-refresh", url: E2E_BASE_URL, httpOnly: true },
  ]);
};
