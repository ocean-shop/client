import type { CatalogCategoryTree } from "@/app/shared/catalog-categories/types/catalog-categories.types";
import type { SupportContacts } from "@/app/shared/support/types/support.types";
import type { HeaderProps } from "../../../types/header.types";

export type MobileHeaderProps = HeaderProps & {
  categories: CatalogCategoryTree[];
  /** Read on the server from the `site` copy; the drawer itself never fetches. */
  support: SupportContacts;
};
