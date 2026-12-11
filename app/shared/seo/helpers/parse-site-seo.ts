import { readContentStringHelper } from "@/app/shared/page-content/helpers/read-content-string";
import type { PageContentDocument } from "@/app/shared/page-content/types/page-content.types";
import { SITE_DESCRIPTION, SITE_NAME } from "../constants/seo.constants";
import type { SiteSeo } from "../types/seo.types";

/** Site name and description of the `site` copy, laid over the built-in ones. */
export const parseSiteSeoHelper = (document: PageContentDocument | null): SiteSeo => {
  return {
    siteName: readContentStringHelper(document?.siteName, SITE_NAME),
    description: readContentStringHelper(document?.seoDescription, SITE_DESCRIPTION),
  };
};
