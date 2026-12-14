import { describe, expect, it } from "vitest";
import { buildProduct, buildProductDetails } from "@/test/fixtures/products";
import { emptyResponse, getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { getCatalogProductsCountAction } from "./actions/get-catalog-products-count";
import { getProductDetailsAction } from "./actions/get-product-details";
import { searchProductsAction } from "./actions/search-products";
import { getCatalogFiltersByCategory } from "./api/get-catalog-filters-by-category";
import { getCatalogProductsByCategory } from "./api/get-catalog-products-by-category";
import { getCatalogProductsBySearch } from "./api/get-catalog-products-by-search";
import { getCatalogProductsCountByCategory } from "./api/get-catalog-products-count-by-category";
import { getMainBannerProduct } from "./api/get-main-banner-product";
import { getPopularProducts } from "./api/get-popular-products";
import { getProductById } from "./api/get-product-by-id";
import { getProductBySlug } from "./api/get-product-by-slug";
import { getProductSitemapEntries } from "./api/get-product-sitemap-entries";
import { getRelatedProducts } from "./api/get-related-products";
import {
  CATALOG_PRODUCTS_EMPTY_RESPONSE,
  PRODUCT_SEARCH_EMPTY_RESPONSE,
} from "./constants/products.constants";

const API = "https://api.test/catalog/products-client";
const query = { page: 2, attributes: [], categoryIds: [] };
const list = { items: [buildProduct()], total: 7, page: 1, limit: 20, totalPages: 1 };

describe("product reads", () => {
  it("request the expected endpoints", async () => {
    const fetchMock = mockFetch(jsonResponse([]));

    await getPopularProducts();
    await getMainBannerProduct();
    await getProductById("id-1");
    await getProductBySlug("sea salt");
    await getRelatedProducts("id-1");
    await getProductSitemapEntries();
    await getCatalogFiltersByCategory("cat-1");

    expect(fetchMock.mock.calls.map((_, index) => getFetchCall(fetchMock, index).url)).toEqual([
      `${API}/popular?shopId=shop-test`,
      `${API}/main-banner?shopId=shop-test`,
      `${API}/id-1?shopId=shop-test`,
      `${API}/by-slug/sea%20salt?shopId=shop-test`,
      `${API}/id-1/related?shopId=shop-test`,
      `${API}/sitemap?shopId=shop-test`,
      `${API}/filters/by-category/cat-1?shopId=shop-test`,
    ]);
  });

  it("fall back when the API fails", async () => {
    mockFetch(emptyResponse(500));

    await expect(getProductBySlug("x")).resolves.toBeNull();
    await expect(getCatalogProductsByCategory("cat", query)).resolves.toEqual(
      CATALOG_PRODUCTS_EMPTY_RESPONSE
    );
    await expect(getCatalogProductsCountByCategory("cat-err")).resolves.toBe(0);
  });

  it("read category listings and counts", async () => {
    const fetchMock = mockFetch(jsonResponse(list));

    await expect(getCatalogProductsByCategory("cat-1", query)).resolves.toEqual(list);
    await expect(getCatalogProductsCountByCategory("cat-1")).resolves.toBe(7);

    expect(getFetchCall(fetchMock).url).toBe(
      `${API}/by-category/cat-1?page=2&limit=20&shopId=shop-test`
    );
  });

  it("fill in missing filters and categories of a search", async () => {
    mockFetch(jsonResponse(list));

    await expect(getCatalogProductsBySearch({ ...query, searchTerm: "salt" })).resolves.toEqual({
      ...list,
      filters: [],
      categories: [],
    });
  });
});

describe("product actions", () => {
  it("count products for a category or a search", async () => {
    const fetchMock = mockFetch(jsonResponse(list));

    await expect(
      getCatalogProductsCountAction({ kind: "category", categoryId: "c1" }, "available=true")
    ).resolves.toBe(7);
    await expect(getCatalogProductsCountAction({ kind: "search" }, "query=salt")).resolves.toBe(7);

    expect(getFetchCall(fetchMock).url).toBe(
      `${API}/by-category/c1?available=true&limit=1&shopId=shop-test`
    );
    expect(getFetchCall(fetchMock, 1).url).toBe(
      `${API}/by-search?query=salt&limit=1&shopId=shop-test`
    );
  });

  it("loads product details by id", async () => {
    const details = buildProductDetails();
    mockFetch(jsonResponse(details));

    await expect(getProductDetailsAction("id-1")).resolves.toEqual(details);
  });

  it("searches only for long enough terms, clipping long ones", async () => {
    const fetchMock = mockFetch(jsonResponse({ total: 1, items: [] }));

    await expect(searchProductsAction(" a ")).resolves.toBe(PRODUCT_SEARCH_EMPTY_RESPONSE);
    expect(fetchMock).not.toHaveBeenCalled();

    await searchProductsAction(` ${"x".repeat(120)} `);
    expect(getFetchCall(fetchMock).url).toBe(
      `${API}/search?query=${"x".repeat(100)}&shopId=shop-test`
    );
  });
});
