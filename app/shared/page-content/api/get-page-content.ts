import { cache } from "react";
import { API_DEFAULT_REVALIDATE_SECONDS } from "@/app/core/api/constants/api.constants";
import { fetchApiOrFallback } from "@/app/core/api/fetch-api-or-fallback";
import {
  PAGE_CONTENT_API_URL,
  PAGE_CONTENT_CACHE_TAG,
  PAGE_CONTENT_FETCH_TIMEOUT_MS,
} from "../constants/page-content.constants";
import { readContentRecordHelper } from "../helpers/read-content-record";
import type {
  PageContentDocument,
  PageContentKey,
  PageContentParser,
} from "../types/page-content.types";

/**
 * One request per page key and render (`cache`), kept in the Data Cache for the ISR window: pages
 * stay static and the browser never calls the API for copy.
 */
const fetchPageContentDocument = cache(
  async (key: PageContentKey): Promise<PageContentDocument | null> => {
    const response = await fetchApiOrFallback<unknown>(
      `${PAGE_CONTENT_API_URL}/${key}`,
      {
        next: {
          revalidate: API_DEFAULT_REVALIDATE_SECONDS,
          tags: [PAGE_CONTENT_CACHE_TAG, `${PAGE_CONTENT_CACHE_TAG}:${key}`],
        },
        signal: AbortSignal.timeout(PAGE_CONTENT_FETCH_TIMEOUT_MS),
      },
      null
    );

    return readContentRecordHelper(response);
  }
);

/**
 * Server-only: the editable copy of a page. `parse` lays it field by field over the page's
 * built-in constants, so an unreachable API or a broken field still renders today's copy.
 */
export const getPageContent = async <T>(
  key: PageContentKey,
  parse: PageContentParser<T>
): Promise<T> => {
  return parse(await fetchPageContentDocument(key));
};
