import { PAGE_CONTENT_SAFE_HREF_PATTERN } from "../constants/page-content.constants";

/** An `https:`, `tel:` or `mailto:` link, or `null` for anything else (e.g. `javascript:`). */
export const readContentHrefHelper = (value: unknown): string | null => {
  return typeof value === "string" && PAGE_CONTENT_SAFE_HREF_PATTERN.test(value) ? value : null;
};
