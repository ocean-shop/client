import { describe, expect, it } from "vitest";
import {
  buildProduct,
  buildProductDetails,
  buildVariation,
  PRODUCT_ID,
  SECOND_VARIATION_ID,
  VARIATION_ID,
} from "@/test/fixtures/products";
import type { CatalogProductsQuery } from "../types/products.types";
import { buildCatalogProductsPageSearchParamsHelper } from "./build-catalog-products-page-search-params";
import { buildCatalogProductsSearchParamsHelper } from "./build-catalog-products-search-params";
import { buildCatalogSearchHrefHelper } from "./build-catalog-search-href";
import { buildProductHrefHelper } from "./build-product-href";
import { calculateProductDiscountPercentHelper } from "./calculate-product-discount-percent";
import { countCatalogActiveFiltersHelper } from "./count-catalog-active-filters";
import { findProductVariationHelper } from "./find-product-variation";
import { formatProductPriceHelper } from "./format-product-price";
import { formatProductsCountHelper } from "./format-products-count";
import { hasCatalogAttributeValueHelper } from "./has-catalog-attribute-value";
import { mapProductToCardDataHelper } from "./map-product-to-card-data";
import { parseCatalogAttributesHelper } from "./parse-catalog-attributes";
import { parseCatalogCategoryIdsHelper } from "./parse-catalog-category-ids";
import { parseCatalogProductsQueryHelper } from "./parse-catalog-products-query";
import { resolveProductOfferHelper } from "./resolve-product-offer";
import { resolveProductPreviewHelper } from "./resolve-product-preview";
import { toggleCatalogAttributeValueHelper } from "./toggle-catalog-attribute-value";
import { toggleCatalogCategoryIdHelper } from "./toggle-catalog-category-id";

const emptyQuery: CatalogProductsQuery = { page: 1, attributes: [], categoryIds: [] };

/** Strips the locale's narrow no-break spaces so assertions read naturally. */
const normalizeSpaces = (value: string) => value.replace(/\s/g, " ");

describe("catalog search params", () => {
  it("keeps a pristine query empty", () => {
    expect(buildCatalogProductsSearchParamsHelper(emptyQuery).toString()).toBe("");
  });

  it("serializes every filter", () => {
    const params = buildCatalogProductsSearchParamsHelper({
      page: 3,
      searchTerm: "сіль",
      attributes: [
        { name: "color", values: ["red", "blue"] },
        { name: "size", values: [] },
      ],
      categoryIds: ["a", "b"],
      priceFrom: 0,
      priceTo: 500,
      available: false,
      sort: "cheaper",
    });

    expect(Object.fromEntries(params)).toEqual({
      query: "сіль",
      attributes: "color:red,blue",
      categoryIds: "a,b",
      priceFrom: "0",
      priceTo: "500",
      available: "false",
      sort: "cheaper",
      page: "3",
    });
  });

  it("always names the page and size for the API", () => {
    expect(buildCatalogProductsPageSearchParamsHelper(emptyQuery)).toBe("page=1&limit=20");
  });

  it("builds the search results href", () => {
    expect(buildCatalogSearchHrefHelper("морська сіль")).toBe(
      "/catalog/search?query=%D0%BC%D0%BE%D1%80%D1%81%D1%8C%D0%BA%D0%B0+%D1%81%D1%96%D0%BB%D1%8C"
    );
  });
});

describe("parseCatalogProductsQueryHelper", () => {
  it("parses valid params", () => {
    expect(
      parseCatalogProductsQueryHelper({
        page: "2",
        attributes: ["color:red, blue", "size:m;color:red"],
        categoryIds: "a,b,a",
        sort: "new",
        priceFrom: "10",
        priceTo: "20",
        available: "true",
        query: "  sea   salt ",
      })
    ).toEqual({
      page: 2,
      attributes: [
        { name: "color", values: ["red", "blue"] },
        { name: "size", values: ["m"] },
      ],
      categoryIds: ["a", "b"],
      sort: "new",
      priceFrom: 10,
      priceTo: 20,
      available: true,
      searchTerm: "sea salt",
    });
  });

  it("drops invalid or missing params", () => {
    expect(
      parseCatalogProductsQueryHelper({
        page: "-1",
        attributes: [":x", "noseparator", "empty:"],
        sort: "random",
        priceFrom: "-5",
        priceTo: "abc",
        available: "maybe",
        query: "   ",
      })
    ).toEqual({
      page: 1,
      attributes: [],
      categoryIds: [],
      sort: undefined,
      priceFrom: undefined,
      priceTo: undefined,
      available: undefined,
      searchTerm: undefined,
    });

    expect(parseCatalogProductsQueryHelper({ available: "false" }).available).toBe(false);
  });

  it("parses repeated category ids and clips long terms", () => {
    expect(parseCatalogCategoryIdsHelper([" a ", "b,,c"])).toEqual(["a", "b", "c"]);
    expect(parseCatalogAttributesHelper(undefined)).toEqual([]);
    expect(parseCatalogProductsQueryHelper({ query: "x".repeat(150) }).searchTerm).toHaveLength(
      100
    );
  });
});

describe("catalog filter helpers", () => {
  const attributes = [{ name: "color", values: ["red"] }];

  it("counts active filters", () => {
    expect(countCatalogActiveFiltersHelper(emptyQuery)).toBe(0);
    expect(
      countCatalogActiveFiltersHelper({
        ...emptyQuery,
        attributes: [{ name: "color", values: ["red", "blue"] }],
        categoryIds: ["a"],
        priceTo: 100,
        available: true,
      })
    ).toBe(5);
  });

  it("checks and toggles attribute values", () => {
    expect(hasCatalogAttributeValueHelper(attributes, "color", "red")).toBe(true);
    expect(hasCatalogAttributeValueHelper(attributes, "color", "blue")).toBe(false);

    expect(toggleCatalogAttributeValueHelper(attributes, "size", "m")).toEqual([
      ...attributes,
      { name: "size", values: ["m"] },
    ]);
    expect(toggleCatalogAttributeValueHelper(attributes, "color", "blue")).toEqual([
      { name: "color", values: ["red", "blue"] },
    ]);
    expect(
      toggleCatalogAttributeValueHelper(
        [...attributes, { name: "size", values: ["m"] }],
        "color",
        "red"
      )
    ).toEqual([{ name: "size", values: ["m"] }]);
  });

  it("toggles category ids", () => {
    expect(toggleCatalogCategoryIdHelper(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleCatalogCategoryIdHelper(["a", "b"], "a")).toEqual(["b"]);
  });
});

describe("product formatting", () => {
  it("builds product hrefs with an optional category", () => {
    expect(buildProductHrefHelper("salt")).toBe("/product/salt");
    expect(buildProductHrefHelper("salt", "sea & sun")).toBe(
      "/product/salt?category=sea%20%26%20sun"
    );
  });

  it("calculates discounts only for a higher old price", () => {
    expect(calculateProductDiscountPercentHelper("75", "100")).toBe(25);
    expect(calculateProductDiscountPercentHelper("100", "100")).toBeUndefined();
    expect(calculateProductDiscountPercentHelper("100", null)).toBeUndefined();
  });

  it("formats prices and counts in Ukrainian", () => {
    expect(normalizeSpaces(formatProductPriceHelper("1234.6"))).toBe("1 235 ₴");
    expect(formatProductsCountHelper(1)).toBe("1 товар");
    expect(formatProductsCountHelper(3)).toBe("3 товари");
    expect(formatProductsCountHelper(9)).toBe("9 товарів");
    expect(formatProductsCountHelper(1.5)).toBe("1,5 товару".replace("товару", "товарів"));
  });
});

describe("product variations", () => {
  const variations = [
    buildVariation({ id: VARIATION_ID, isDefault: false }),
    buildVariation({ id: SECOND_VARIATION_ID, isDefault: true, images: [] }),
  ];

  it("finds the requested, then the default, then the first variation", () => {
    expect(findProductVariationHelper(variations, VARIATION_ID)?.id).toBe(VARIATION_ID);
    expect(findProductVariationHelper(variations, "missing")?.id).toBe(SECOND_VARIATION_ID);
    expect(findProductVariationHelper([buildVariation({ isDefault: false })])?.id).toBe(
      VARIATION_ID
    );
    expect(findProductVariationHelper()).toBeUndefined();
  });

  it("previews a variation, reusing the product gallery when it has no photos", () => {
    const product = buildProduct({ variations });

    expect(resolveProductPreviewHelper(product)).toEqual({
      price: "150.00",
      oldPrice: null,
      images: product.images,
    });
    expect(resolveProductPreviewHelper(buildProduct()).price).toBe("200.00");
  });

  it("resolves the offer of a variable and a simple product", () => {
    const variable = buildProductDetails({ variations });

    expect(resolveProductOfferHelper(variable, VARIATION_ID)).toMatchObject({
      id: VARIATION_ID,
      sku: "SKU-1-S",
      available: true,
    });
    expect(resolveProductOfferHelper(buildProductDetails())).toMatchObject({
      id: PRODUCT_ID,
      sku: "SKU-1",
      price: "200.00",
    });
  });
});

describe("mapProductToCardDataHelper", () => {
  it("maps a discounted product to card data", () => {
    const card = mapProductToCardDataHelper(buildProduct(), "electronics");

    expect(card).toMatchObject({
      id: PRODUCT_ID,
      href: "/product/sea-salt?category=electronics",
      image: "https://cdn.test/salt.jpg",
      imageAlt: "Сіль",
      badge: { label: "−20%", tone: "sale" },
    });
    expect(normalizeSpaces(card.oldPrice ?? "")).toBe("250 ₴");
  });

  it("falls back to the name for alt text and skips missing discounts", () => {
    const card = mapProductToCardDataHelper(buildProduct({ images: [], oldPrice: null }));

    expect(card).toMatchObject({ image: null, imageAlt: "Морська сіль", oldPrice: undefined });
    expect(card.badge).toBeUndefined();
  });
});
