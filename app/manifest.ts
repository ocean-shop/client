import type { MetadataRoute } from "next";
import { getSiteSeo } from "./shared/seo/api/get-site-seo";
import { getShopSettings } from "./shared/shop-settings/api/get-shop-settings";

// The manifest cannot read CSS variables, so it takes the shop's colors straight from the settings.
const manifest = async (): Promise<MetadataRoute.Manifest> => {
  const [{ colorScheme }, { siteName, description }] = await Promise.all([
    getShopSettings(),
    getSiteSeo(),
  ]);

  return {
    name: siteName,
    short_name: siteName,
    description,
    lang: "uk",
    start_url: "/",
    display: "standalone",
    background_color: colorScheme.background,
    theme_color: colorScheme.accent,
    icons: [{ src: "/favicon.ico", sizes: "any", type: "image/x-icon" }],
  };
};

export default manifest;
