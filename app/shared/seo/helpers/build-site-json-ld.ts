import type { SupportContacts } from "@/app/shared/support/types/support.types";
import {
  CATALOG_PRODUCTS_QUERY_PARAM,
  CATALOG_SEARCH_PAGE_PATH,
} from "@/app/shared/products/constants/products.constants";
import { SCHEMA_ORG_CONTEXT, SITE_URL } from "../constants/seo.constants";
import type { JsonLdData, SiteSeo } from "../types/seo.types";

/**
 * Who runs the store and how to search it, rendered once by the root layout. The `SearchAction`
 * lets Google show a search box for the site right in its results.
 */
export const buildSiteJsonLdHelper = (
  { siteName, description }: SiteSeo,
  support: SupportContacts
): JsonLdData => {
  const searchUrl = new URL(CATALOG_SEARCH_PAGE_PATH, SITE_URL);
  const organizationId = `${SITE_URL}/#organization`;

  return {
    "@context": SCHEMA_ORG_CONTEXT,
    "@graph": [
      {
        "@type": "Organization",
        "@id": organizationId,
        name: siteName,
        url: SITE_URL,
        description,
        email: support.email,
        telephone: support.phone,
      },
      {
        "@type": "WebSite",
        name: siteName,
        url: SITE_URL,
        inLanguage: "uk",
        publisher: { "@id": organizationId },
        potentialAction: {
          "@type": "SearchAction",
          target: `${searchUrl}?${CATALOG_PRODUCTS_QUERY_PARAM.query}={search_term_string}`,
          "query-input": "required name=search_term_string",
        },
      },
    ],
  };
};
