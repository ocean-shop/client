import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { buildCategory } from "@/test/fixtures/products";
import { emptyResponse, getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { getCatalogCategories } from "./api/get-catalog-categories";
import { getCatalogSubCategories } from "./api/get-catalog-sub-categories";
import { buildCatalogCategoryHrefHelper } from "./helpers/build-catalog-category-href";
import { buildCatalogCategoryTreeHelper } from "./helpers/build-catalog-category-tree";
import { filterParentCategoriesHelper } from "./helpers/filter-parent-categories";
import { findCatalogCategoryBySlugHelper } from "./helpers/find-catalog-category-by-slug";
import { getCatalogCategoryAncestorsHelper } from "./helpers/get-catalog-category-ancestors";
import { getCatalogCategoryTreeHelper } from "./helpers/get-catalog-category-tree";
import { useActiveCatalogCategory } from "./hooks/use-active-catalog-category";

const root = buildCategory({ id: "root", slug: "root" });
const child = buildCategory({ id: "child", slug: "child", parentId: "root" });
const grandchild = buildCategory({ id: "grand", slug: "grand", parentId: "child" });
const orphan = buildCategory({ id: "orphan", slug: "orphan", parentId: "missing" });
const categories = [root, child, grandchild, orphan];

describe("catalog category helpers", () => {
  it("build hrefs and find categories by slug", () => {
    expect(buildCatalogCategoryHrefHelper("phones")).toBe("/catalog/phones");
    expect(findCatalogCategoryBySlugHelper(categories, "child")).toBe(child);
    expect(findCatalogCategoryBySlugHelper(categories, "none")).toBeUndefined();
  });

  it("build a one-level tree and pick parents", () => {
    expect(buildCatalogCategoryTreeHelper(categories)).toEqual([{ ...root, subs: [child] }]);
    expect(filterParentCategoriesHelper([root, child, buildCategory({ id: "r2" })], 1)).toEqual([
      root,
    ]);
  });

  it("walk up the ancestors until the chain breaks", () => {
    expect(getCatalogCategoryAncestorsHelper(categories, grandchild)).toEqual([root, child]);
    expect(getCatalogCategoryAncestorsHelper(categories, orphan)).toEqual([]);
    expect(getCatalogCategoryAncestorsHelper(categories, root)).toEqual([]);
  });
});

describe("catalog category reads", () => {
  it("read categories, the tree and sub categories", async () => {
    const fetchMock = mockFetch(jsonResponse({ items: categories }));

    await expect(getCatalogCategories()).resolves.toEqual(categories);
    await expect(getCatalogCategoryTreeHelper()).resolves.toHaveLength(1);

    mockFetch(jsonResponse([child]));
    await expect(getCatalogSubCategories("root")).resolves.toEqual([child]);

    expect(getFetchCall(fetchMock).url).toBe("https://api.test/catalog/categories-client?limit=20");
  });

  it("fall back to empty lists", async () => {
    mockFetch(emptyResponse(500));

    await expect(getCatalogCategories()).resolves.toEqual([]);
    await expect(getCatalogSubCategories("x")).resolves.toEqual([]);
  });
});

describe("useActiveCatalogCategory", () => {
  it("starts on the first category and switches on demand", () => {
    const tree = [
      { ...root, subs: [] },
      { ...buildCategory({ id: "second" }), subs: [] },
    ];
    const { result } = renderHook(() => useActiveCatalogCategory(tree));

    expect(result.current.activeCategory.id).toBe("root");

    act(() => result.current.setActiveCategoryId("second"));
    expect(result.current.activeCategory.id).toBe("second");

    act(() => result.current.setActiveCategoryId("missing"));
    expect(result.current.activeCategory.id).toBe("root");
  });
});
