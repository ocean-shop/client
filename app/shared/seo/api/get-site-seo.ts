import { getPageContent } from "@/app/shared/page-content/api/get-page-content";
import { PAGE_CONTENT_KEY } from "@/app/shared/page-content/constants/page-content.constants";
import { parseSiteSeoHelper } from "../helpers/parse-site-seo";
import type { SiteSeo } from "../types/seo.types";

/** Server-only: shares the cached `site` request with the header and footer of the same render. */
export const getSiteSeo = (): Promise<SiteSeo> => {
  return getPageContent(PAGE_CONTENT_KEY.site, parseSiteSeoHelper);
};
