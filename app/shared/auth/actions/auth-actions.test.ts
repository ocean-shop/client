import { beforeEach, describe, expect, it, vi } from "vitest";
import { getShopSettings } from "@/app/shared/shop-settings/api/get-shop-settings";
import { SHOP_SETTINGS_FALLBACK } from "@/app/shared/shop-settings/constants/shop-settings.constants";
import { cookieStore } from "@/test/mocks/next-headers";
import { buildTestAuthToken } from "@/test/utils/auth-token";
import { emptyResponse, getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import {
  AUTH_ACCESS_TOKEN_COOKIE,
  AUTH_PHONE_LOGIN_DISABLED_FAILURE,
  AUTH_REFRESH_TOKEN_COOKIE,
  AUTH_SOCIAL_EXPIRED_NONCE_FAILURE,
  AUTH_SOCIAL_INVALID_INPUT_FAILURE,
  AUTH_SOCIAL_NONCE_COOKIE,
} from "../constants/auth.constants";
import type { SocialSignInInput } from "../types/auth.types";
import { getIsSignedInAction } from "./get-is-signed-in";
import { logoutAction } from "./logout";
import { requestClientOtpAction } from "./request-client-otp";
import { signInWithSocialAction } from "./sign-in-with-social";
import { startSocialSignInAction } from "./start-social-sign-in";
import { verifyClientOtpAction } from "./verify-client-otp";

vi.mock("@/app/shared/shop-settings/api/get-shop-settings", () => ({
  getShopSettings: vi.fn(),
}));

const sessionResponse = () =>
  jsonResponse({ user: { id: "u1" }, accessToken: "at", refreshToken: "rt" });

beforeEach(() => {
  vi.mocked(getShopSettings).mockResolvedValue(SHOP_SETTINGS_FALLBACK);
});

describe("getIsSignedInAction", () => {
  it("reports whether a session cookie holds a user", async () => {
    await expect(getIsSignedInAction()).resolves.toBe(false);

    cookieStore.seed({ [AUTH_ACCESS_TOKEN_COOKIE]: buildTestAuthToken({ sub: "u1" }) });

    await expect(getIsSignedInAction()).resolves.toBe(true);
  });
});

describe("logoutAction", () => {
  it("ends the backend session and clears the cookies", async () => {
    cookieStore.seed({ [AUTH_ACCESS_TOKEN_COOKIE]: "at", [AUTH_REFRESH_TOKEN_COOKIE]: "rt" });
    const fetchMock = mockFetch(emptyResponse(204));

    await logoutAction();

    expect(getFetchCall(fetchMock).url).toBe("https://api.test/user/auth/client/logout");
    expect(cookieStore.has(AUTH_ACCESS_TOKEN_COOKIE)).toBe(false);
  });

  it("clears the cookies even when the backend is unreachable", async () => {
    cookieStore.seed({ [AUTH_REFRESH_TOKEN_COOKIE]: "rt" });
    mockFetch(new Error("offline"));

    await logoutAction();

    expect(cookieStore.has(AUTH_REFRESH_TOKEN_COOKIE)).toBe(false);
  });

  it("skips the backend call without a refresh token", async () => {
    const fetchMock = mockFetch(emptyResponse(204));

    await logoutAction();

    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("requestClientOtpAction", () => {
  it("requests a code for an email login", async () => {
    const fetchMock = mockFetch(emptyResponse(201));

    await expect(requestClientOtpAction({ login: "a@b.c" } as never)).resolves.toEqual({
      ok: true,
    });
    expect(getFetchCall(fetchMock).url).toBe("https://api.test/user/auth/client/request-otp");
    expect(JSON.parse(String(getFetchCall(fetchMock).init.body))).toEqual({
      login: "a@b.c",
      shopId: "shop-test",
    });
  });

  it("refuses phone logins while the shop has them off", async () => {
    const fetchMock = mockFetch(emptyResponse(201));

    await expect(requestClientOtpAction({ login: "+380501234567" } as never)).resolves.toBe(
      AUTH_PHONE_LOGIN_DISABLED_FAILURE
    );
    await expect(requestClientOtpAction(null as never)).resolves.toBe(
      AUTH_PHONE_LOGIN_DISABLED_FAILURE
    );
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("allows phone logins when enabled and reports backend failures", async () => {
    vi.mocked(getShopSettings).mockResolvedValue({
      ...SHOP_SETTINGS_FALLBACK,
      features: { ...SHOP_SETTINGS_FALLBACK.features, isPhoneLoginEnabled: true },
    });
    mockFetch(emptyResponse(429));

    await expect(requestClientOtpAction({ login: "+380501234567" } as never)).resolves.toEqual({
      ok: false,
      status: 429,
    });
  });
});

describe("verifyClientOtpAction", () => {
  it("binds the login to this shop", async () => {
    const fetchMock = mockFetch(sessionResponse());

    await expect(
      verifyClientOtpAction({ login: "a@b.c", code: "123456" } as never)
    ).resolves.toEqual({ ok: true, user: { id: "u1" } });

    const { url, init } = getFetchCall(fetchMock);
    expect(url).toBe("https://api.test/user/auth/client/verify-otp");
    expect(JSON.parse(String(init.body))).toMatchObject({ shopId: "shop-test", code: "123456" });
  });
});

describe("startSocialSignInAction", () => {
  it("issues a nonce and keeps it in an httpOnly cookie", async () => {
    const nonce = await startSocialSignInAction();

    expect(cookieStore.get(AUTH_SOCIAL_NONCE_COOKIE)?.value).toBe(nonce);
  });
});

describe("signInWithSocialAction", () => {
  it("rejects unknown providers, empty or oversized tokens", async () => {
    const invalidInputs = [
      { provider: "twitter", token: "t" },
      { provider: "google", token: "  " },
      { provider: "google", token: "x".repeat(4097) },
      null,
    ];

    for (const input of invalidInputs) {
      await expect(signInWithSocialAction(input as unknown as SocialSignInInput)).resolves.toBe(
        AUTH_SOCIAL_INVALID_INPUT_FAILURE
      );
    }
  });

  it("signs in with a Facebook access token", async () => {
    const fetchMock = mockFetch(sessionResponse());

    await expect(
      signInWithSocialAction({ provider: "facebook", token: " fb " })
    ).resolves.toMatchObject({ ok: true });

    const { url, init } = getFetchCall(fetchMock);
    expect(url).toBe("https://api.test/user/auth/client/facebook");
    expect(JSON.parse(String(init.body))).toEqual({ accessToken: "fb", shopId: "shop-test" });
  });

  it("signs in with a Google token and the one-time nonce", async () => {
    cookieStore.seed({ [AUTH_SOCIAL_NONCE_COOKIE]: "nonce-1" });
    const fetchMock = mockFetch(sessionResponse());

    await expect(
      signInWithSocialAction({ provider: "google", token: "id" })
    ).resolves.toMatchObject({ ok: true });

    expect(JSON.parse(String(getFetchCall(fetchMock).init.body))).toEqual({
      idToken: "id",
      nonce: "nonce-1",
      shopId: "shop-test",
    });
    expect(cookieStore.has(AUTH_SOCIAL_NONCE_COOKIE)).toBe(false);
  });

  it("fails when the Google nonce expired", async () => {
    await expect(signInWithSocialAction({ provider: "google", token: "id" })).resolves.toBe(
      AUTH_SOCIAL_EXPIRED_NONCE_FAILURE
    );
  });
});
