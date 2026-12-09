import type { SearchParamsRecord } from "@/app/core/search-params/types/search-params.types";
import type { SeoFields } from "@/app/shared/seo/types/seo.types";

export type ProductImage = {
  id: string;
  url: string;
  /** Set in the admin; the product name stands in when it is empty. */
  alt: string | null;
};

export type ProductTag = {
  id: string;
  name: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  sku: string | null;
  price: string;
  oldPrice: string | null;
  images: ProductImage[];
  /**
   * A variable product keeps `price` at zero and its photos here; empty for simple products.
   * Optional on listings: responses cached before the API started sending it lack it.
   */
  variations?: ProductVariation[];
};

export type ProductVariation = {
  id: string;
  sku: string | null;
  name: string | null;
  title: string | null;
  price: string;
  oldPrice: string | null;
  available: boolean;
  isDefault: boolean;
  images: ProductImage[];
};

/** Icon keys the AI landing may use; the storefront maps them to its own icon set. */
export type ProductAiLandingIcon =
  | "check"
  | "star"
  | "shield"
  | "truck"
  | "gift"
  | "heart"
  | "leaf"
  | "sparkles"
  | "clock"
  | "award"
  | "zap"
  | "droplet"
  | "sun"
  | "snowflake"
  | "package"
  | "ruler"
  | "thumbs-up"
  | "wave";

export type ProductAiLandingImagePosition = "left" | "right";

/** `imageIndex` points into the product's own `images`; null when the section has no photo. */
export type ProductAiLandingHeroSection = {
  type: "hero";
  title: string;
  subtitle: string;
  imageIndex: number | null;
  /** A 1-3 word call to action, possibly empty; the API sends no link for it. */
  ctaLabel: string;
};

export type ProductAiLandingFeaturesSection = {
  type: "features";
  title: string;
  items: { icon: ProductAiLandingIcon; title: string; text: string }[];
};

export type ProductAiLandingHighlightSection = {
  type: "highlight";
  title: string;
  text: string;
  imageIndex: number | null;
  imagePosition: ProductAiLandingImagePosition;
};

export type ProductAiLandingSpecsSection = {
  type: "specs";
  title: string;
  rows: { label: string; value: string }[];
};

export type ProductAiLandingFaqSection = {
  type: "faq";
  title: string;
  items: { question: string; answer: string }[];
};

export type ProductAiLandingSection =
  | ProductAiLandingHeroSection
  | ProductAiLandingFeaturesSection
  | ProductAiLandingHighlightSection
  | ProductAiLandingSpecsSection
  | ProductAiLandingFaqSection;

/** AI-written plain-text sections for the product page; `version` lets the format evolve. */
export type ProductAiLanding = {
  content: {
    version: number;
    sections: ProductAiLandingSection[];
  };
  generatedAt: string;
};

/** A single product as returned by the product endpoint, with its relations loaded. */
export type ProductDetails = Product &
  SeoFields & {
    description: string | null;
    available: boolean;
    tags: ProductTag[];
    variations: ProductVariation[];
    /**
     * Null when the shop has not switched the landing on for this product or it is not
     * generated yet. Optional: responses cached before the API started sending it lack it.
     */
    aiLanding?: ProductAiLanding | null;
  };

/**
 * Price, stock and photos the product page currently shows: they come from the selected
 * variation when the product has any, and from the product itself when it does not.
 */
export type ProductOffer = {
  id: string;
  sku: string | null;
  price: string;
  oldPrice: string | null;
  available: boolean;
  images: ProductImage[];
};

/** What a product card or list row shows: the default variation's price and photos, if any. */
export type ProductPreview = Pick<ProductOffer, "price" | "oldPrice" | "images">;

export type CatalogFilter = {
  name: string;
  values: string[];
};

/**
 * A category a listing can be narrowed to, as the search response lists them: `parentId`
 * carries the nesting, so the filter panel builds the tree without asking for it.
 */
export type CatalogCategoryOption = {
  id: string;
  name: string;
  slug: string;
  parentId: string | null;
};

export type CatalogProductSort = "popular" | "cheaper" | "expensive" | "new";

export type CatalogProductsQuery = {
  page: number;
  attributes: CatalogFilter[];
  /**
   * Set on the search results page only: the category page is already a category, so
   * only a search can be narrowed to several of them.
   */
  categoryIds: string[];
  sort?: CatalogProductSort;
  priceFrom?: number;
  priceTo?: number;
  available?: boolean;
  /** Set on the search results page only; travels in the URL and in the API request alike. */
  searchTerm?: string;
};

/** Which listing a catalog query runs against: the products of a category, or a search term. */
export type CatalogProductsSource = { kind: "category"; categoryId: string } | { kind: "search" };

export type ProductListResponse = {
  items: Product[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

/**
 * A search page plus everything the term can be narrowed by — the attribute filters and the
 * categories holding the matched products — so the results and the filter panel come from a
 * single request. The category page gets the same filters from
 * `filters/by-category/:categoryId`, which it asks for once per category instead of once per page.
 *
 * Both lists describe the term alone, so they stay put as filters are ticked.
 */
export type ProductSearchListResponse = ProductListResponse & {
  filters: CatalogFilter[];
  categories: CatalogCategoryOption[];
};

export type CatalogProductsSearchParams = SearchParamsRecord;

/** One product URL of the sitemap; `updatedAt` arrives as an ISO string. */
export type ProductSitemapEntry = {
  slug: string;
  updatedAt: string;
};

/** A suggestion row in the header search panel: one image and one price, nothing else. */
export type ProductSearchItem = {
  id: string;
  slug: string;
  name: string;
  price: string;
  oldPrice: string | null;
  image: string | null;
};

export type ProductSearchResponse = {
  total: number;
  items: ProductSearchItem[];
};
