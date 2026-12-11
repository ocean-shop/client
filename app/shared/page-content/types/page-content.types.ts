import type { PAGE_CONTENT_KEY } from "../constants/page-content.constants";

export type PageContentKey = (typeof PAGE_CONTENT_KEY)[keyof typeof PAGE_CONTENT_KEY];

/** A page document as the backend sends it; read defensively, so every value is `unknown`. */
export type PageContentDocument = Record<string, unknown>;

/** Turns a raw document (or `null` when the API is unavailable) into the page's typed copy. */
export type PageContentParser<T> = (document: PageContentDocument | null) => T;
