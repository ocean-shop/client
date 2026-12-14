import type { CartItem } from "@/app/shared/cart/types/cart.types";
import type { CatalogCategory } from "@/app/shared/catalog-categories/types/catalog-categories.types";
import type {
  Product,
  ProductDetails,
  ProductVariation,
} from "@/app/shared/products/types/products.types";

export const PRODUCT_ID = "11111111-1111-4111-8111-111111111111";
export const VARIATION_ID = "22222222-2222-4222-8222-222222222222";
export const SECOND_VARIATION_ID = "33333333-3333-4333-8333-333333333333";

export const buildProduct = (overrides: Partial<Product> = {}): Product => ({
  id: PRODUCT_ID,
  slug: "sea-salt",
  name: "Морська сіль",
  sku: "SKU-1",
  price: "200.00",
  oldPrice: "250.00",
  images: [{ id: "img-1", url: "https://cdn.test/salt.jpg", alt: "Сіль" }],
  variations: [],
  ...overrides,
});

export const buildVariation = (overrides: Partial<ProductVariation> = {}): ProductVariation => ({
  id: VARIATION_ID,
  sku: "SKU-1-S",
  name: "small",
  title: "Мала",
  price: "150.00",
  oldPrice: null,
  available: true,
  isDefault: true,
  images: [{ id: "img-v", url: "https://cdn.test/salt-small.jpg", alt: null }],
  ...overrides,
});

export const buildProductDetails = (overrides: Partial<ProductDetails> = {}): ProductDetails => ({
  ...buildProduct(),
  description: "Опис товару",
  available: true,
  tags: [{ id: "tag-1", name: "Новинка" }],
  variations: [],
  metaTitle: null,
  metaDescription: null,
  canonicalUrl: null,
  noIndex: false,
  aiLanding: null,
  ...overrides,
});

export const buildCartItem = (overrides: Partial<CartItem> = {}): CartItem => ({
  id: PRODUCT_ID,
  productId: PRODUCT_ID,
  productSlug: "sea-salt",
  name: "Морська сіль",
  variationLabel: null,
  sku: "SKU-1",
  image: "https://cdn.test/salt.jpg",
  price: "200.00",
  oldPrice: "250.00",
  quantity: 1,
  ...overrides,
});

export const buildCategory = (overrides: Partial<CatalogCategory> = {}): CatalogCategory => ({
  id: "cat-1",
  name: "Електроніка",
  slug: "electronics",
  parentId: null,
  ...overrides,
});
