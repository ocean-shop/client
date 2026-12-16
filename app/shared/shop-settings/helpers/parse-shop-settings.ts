import { readContentImageUrlHelper } from "@/app/shared/page-content/helpers/read-content-image-url";
import { SHOP_SETTINGS_FALLBACK } from "../constants/shop-settings.constants";
import type { ShopSettings, ShopSettingsResponse } from "../types/shop-settings.types";
import { parseShopColorSchemeHelper } from "./parse-shop-color-scheme";

/**
 * A feature is on only when the backend says exactly `true`; a broken body degrades to defaults.
 * A logo `next/image` may not load (not `https`, host not allow-listed) becomes `null`, so the
 * header keeps the built-in brand instead of a broken image.
 */
export const parseShopSettingsHelper = (response: ShopSettingsResponse | null): ShopSettings => {
  if (!response || typeof response !== "object") return SHOP_SETTINGS_FALLBACK;

  return {
    features: {
      isUkrposhtaEnabled: response.useUkrposhta === true,
      isPhoneLoginEnabled: response.usePhoneLogin === true,
      isAutomaticPaymentEnabled: response.useAutomaticPayment === true,
      isOneClickPurchaseEnabled: response.useOneClickPurchase === true,
      isCouponsEnabled: response.useCoupons === true,
    },
    colorScheme: parseShopColorSchemeHelper(response.colorScheme),
    logoUrl: readContentImageUrlHelper(response.logoUrl, null),
  };
};
