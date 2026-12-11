import type { Metadata } from "next";
import { buildCatalogCategoryHrefHelper } from "@/app/shared/catalog-categories/helpers/build-catalog-category-href";
import type { CatalogCategory } from "@/app/shared/catalog-categories/types/catalog-categories.types";
import { buildSeoMetadataHelper } from "@/app/shared/seo/helpers/build-seo-metadata";
import type { SiteSeo } from "@/app/shared/seo/types/seo.types";

/** Filtered, sorted and paged views of a category all point their canonical at the bare category. */
export const buildCatalogCategoryMetadataHelper = (
  category: CatalogCategory,
  site: SiteSeo
): Metadata => {
  return buildSeoMetadataHelper({
    site,
    title: category.name,
    path: buildCatalogCategoryHrefHelper(category.slug),
    metaTitle: category.metaTitle,
    metaDescription: category.metaDescription,
    canonicalUrl: category.canonicalUrl,
    noIndex: category.noIndex,
  });
};
