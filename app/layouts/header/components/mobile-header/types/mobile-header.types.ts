import type { CatalogCategoryTree } from "@/app/shared/catalog-categories/types/catalog-categories.types";
import type { SupportContacts } from "@/app/shared/support/types/support.types";

export type MobileHeaderProps = {
  categories: CatalogCategoryTree[];
  /** Read on the server from the `site` copy; the drawer itself never fetches. */
  support: SupportContacts;
};
