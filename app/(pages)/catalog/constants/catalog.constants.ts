import type { BreadcrumbItem } from "@/app/ui/breadcrumb/types/breadcrumb.types";

export const CATALOG_PRODUCTS_COUNT_QUERY_KEY = "catalog-products-count";

/** Keeps typing in the price inputs from firing a count request per keystroke. */
export const CATALOG_PRODUCTS_COUNT_DEBOUNCE_MS = 350;

export const CATALOG_SEARCH_METADATA_TITLE = "Пошук";

/**
 * Columns are `minmax(0, …)`: an implicit `auto` column would grow to the sub-category swipe rail's
 * full width and push the whole page (cart sheet, bottom tab bar) wider than the screen.
 */
const CATALOG_CONTENT_BASE_CLASS_NAME =
  "mx-auto grid max-w-page grid-cols-1 items-start gap-8 px-4.5 pb-14 pt-4 lg:px-10 lg:pt-6.5";

/** Shared by the catalog page and its loading skeleton so the two occupy the same layout. */
export const CATALOG_PAGE_CLASS_NAME = "flex-1 bg-surface-soft";
export const CATALOG_TOOLBAR_CLASS_NAME =
  "sticky top-[var(--mobile-header-height)] z-20 flex gap-2.5 border-t border-border-soft bg-background px-4.5 py-2.5 lg:hidden";
export const CATALOG_CONTENT_CLASS_NAME = `${CATALOG_CONTENT_BASE_CLASS_NAME} lg:grid-cols-[284px_minmax(0,1fr)]`;
/** The same layout without the filters column, for a search term that matched nothing. */
export const CATALOG_CONTENT_WITHOUT_FILTERS_CLASS_NAME = CATALOG_CONTENT_BASE_CLASS_NAME;

/** No query has run yet on first load, so the skeleton fills a plausible first page. */
export const CATALOG_SKELETON_PRODUCT_COUNT = 8;

/** Shared by the category listing and the search results listing. */
export const CATALOG_HOME_BREADCRUMB_ITEM: BreadcrumbItem = {
  label: "Головна",
  href: "/",
};

export const CATALOG_NO_MATCHES_MESSAGE =
  "За обраними фільтрами товарів не знайдено. Спробуйте змінити параметри.";
