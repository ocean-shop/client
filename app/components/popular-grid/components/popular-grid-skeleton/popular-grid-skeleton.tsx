import { ProductCardSkeleton } from "@/app/ui/product-card-skeleton/product-card-skeleton";
import {
  POPULAR_GRID_CLASS_NAME,
  POPULAR_GRID_CONTAINER_CLASS_NAME,
  POPULAR_GRID_HEADER_CLASS_NAME,
  POPULAR_GRID_SECTION_CLASS_NAME,
  POPULAR_GRID_TITLE,
  POPULAR_GRID_TITLE_CLASS_NAME,
} from "../../constants/popular-grid.constants";
import {
  POPULAR_GRID_SKELETON_CARD_COUNT,
  POPULAR_GRID_SKELETON_CATEGORIES_CLASS_NAME,
  POPULAR_GRID_SKELETON_CATEGORY_CLASS_NAME,
  POPULAR_GRID_SKELETON_CATEGORY_WIDTH_CLASS_NAMES,
  POPULAR_GRID_SKELETON_LOADING_LABEL,
} from "./constants/popular-grid-skeleton.constants";

/**
 * Suspense fallback of the home page's popular products: the real title over placeholder category
 * links and product cards, laid out with the same classes as {@link PopularGrid}.
 */
export const PopularGridSkeleton = () => {
  return (
    <section
      role="status"
      aria-busy
      aria-label={POPULAR_GRID_SKELETON_LOADING_LABEL}
      className={POPULAR_GRID_SECTION_CLASS_NAME}
    >
      <div className={POPULAR_GRID_CONTAINER_CLASS_NAME}>
        <div className={POPULAR_GRID_HEADER_CLASS_NAME}>
          <h2 className={POPULAR_GRID_TITLE_CLASS_NAME}>{POPULAR_GRID_TITLE}</h2>

          <div aria-hidden className={POPULAR_GRID_SKELETON_CATEGORIES_CLASS_NAME}>
            {POPULAR_GRID_SKELETON_CATEGORY_WIDTH_CLASS_NAMES.map((widthClassName, index) => (
              <div
                key={index}
                className={`${POPULAR_GRID_SKELETON_CATEGORY_CLASS_NAME} ${widthClassName}`}
              />
            ))}
          </div>
        </div>

        <div className={POPULAR_GRID_CLASS_NAME}>
          {Array.from({ length: POPULAR_GRID_SKELETON_CARD_COUNT }, (_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </section>
  );
};
