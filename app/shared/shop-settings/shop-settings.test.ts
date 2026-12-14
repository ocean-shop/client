import { describe, expect, it } from "vitest";
import { emptyResponse, getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { getShopSettings } from "./api/get-shop-settings";
import {
  SHOP_SETTINGS_DEFAULT_COLOR_SCHEME,
  SHOP_SETTINGS_FALLBACK,
} from "./constants/shop-settings.constants";
import { buildShopThemeStyleHelper } from "./helpers/build-shop-theme-style";
import { parseShopColorSchemeHelper } from "./helpers/parse-shop-color-scheme";
import { parseShopSettingsHelper } from "./helpers/parse-shop-settings";

describe("parseShopColorSchemeHelper", () => {
  it("accepts strict hex colors only", () => {
    const scheme = parseShopColorSchemeHelper({
      accent: "#ABCDEF",
      background: "red",
      foreground: "#fff",
    });

    expect(scheme.accent).toBe("#abcdef");
    expect(scheme.background).toBe(SHOP_SETTINGS_DEFAULT_COLOR_SCHEME.background);
    expect(scheme.foreground).toBe(SHOP_SETTINGS_DEFAULT_COLOR_SCHEME.foreground);
    expect(parseShopColorSchemeHelper("nope")).toEqual(SHOP_SETTINGS_DEFAULT_COLOR_SCHEME);
  });
});

describe("parseShopSettingsHelper", () => {
  it("turns on only features that are exactly true", () => {
    expect(
      parseShopSettingsHelper({ useUkrposhta: true, usePhoneLogin: "true", useCoupons: true })
        .features
    ).toEqual({
      isUkrposhtaEnabled: true,
      isPhoneLoginEnabled: false,
      isAutomaticPaymentEnabled: false,
      isOneClickPurchaseEnabled: false,
      isCouponsEnabled: true,
    });
  });

  it("falls back for a missing body", () => {
    expect(parseShopSettingsHelper(null)).toBe(SHOP_SETTINGS_FALLBACK);
  });
});

describe("buildShopThemeStyleHelper", () => {
  it("writes only tokens that differ from the stylesheet", () => {
    expect(buildShopThemeStyleHelper(SHOP_SETTINGS_DEFAULT_COLOR_SCHEME)).toBeUndefined();
    expect(
      buildShopThemeStyleHelper({ ...SHOP_SETTINGS_DEFAULT_COLOR_SCHEME, accent: "#000000" })
    ).toEqual({ "--accent": "#000000" });
  });
});

describe("getShopSettings", () => {
  it("reads the shop's settings", async () => {
    const fetchMock = mockFetch(jsonResponse({ useCoupons: true }));

    await expect(getShopSettings()).resolves.toMatchObject({
      features: { isCouponsEnabled: true },
    });
    expect(getFetchCall(fetchMock).url).toBe("https://api.test/settings/shops-client/shop-test");
  });

  it("falls back when the API fails", async () => {
    mockFetch(emptyResponse(500));

    await expect(getShopSettings()).resolves.toBe(SHOP_SETTINGS_FALLBACK);
  });
});
