import { getCatalogCategories } from "@/app/shared/catalog-categories/api/get-catalog-categories";
import { CATALOG_CATEGORIES_POPULAR_LIMIT } from "@/app/shared/catalog-categories/constants/catalog-categories.constants";
import { filterParentCategoriesHelper } from "@/app/shared/catalog-categories/helpers/filter-parent-categories";
import { getPopularProducts } from "@/app/shared/products/api/get-popular-products";
import { mapProductToCardDataHelper } from "@/app/shared/products/helpers/map-product-to-card-data";
import { ProductActionsCard } from "../product-actions-card/product-actions-card";
import { PopularGridCategories } from "./components/popular-grid-categories/popular-grid-categories";
import {
  POPULAR_GRID_CLASS_NAME,
  POPULAR_GRID_CONTAINER_CLASS_NAME,
  POPULAR_GRID_HEADER_CLASS_NAME,
  POPULAR_GRID_SECTION_CLASS_NAME,
  POPULAR_GRID_TITLE,
  POPULAR_GRID_TITLE_CLASS_NAME,
} from "./constants/popular-grid.constants";

export const PopularGrid = async () => {
  const [categories, products] = await Promise.all([getCatalogCategories(), getPopularProducts()]);
  const popularCategories = filterParentCategoriesHelper(
    categories,
    CATALOG_CATEGORIES_POPULAR_LIMIT
  );

  return (
    <section className={POPULAR_GRID_SECTION_CLASS_NAME}>
      <div className={POPULAR_GRID_CONTAINER_CLASS_NAME}>
        <div className={POPULAR_GRID_HEADER_CLASS_NAME}>
          <h2 className={POPULAR_GRID_TITLE_CLASS_NAME}>{POPULAR_GRID_TITLE}</h2>

          <PopularGridCategories categories={popularCategories} />
        </div>

        <div className={POPULAR_GRID_CLASS_NAME}>
          {products.map((product) => (
            <ProductActionsCard key={product.id} product={mapProductToCardDataHelper(product)} />
          ))}
        </div>
      </div>
    </section>
  );
};
