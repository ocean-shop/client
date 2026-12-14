import { beforeEach, describe, expect, it, vi } from "vitest";
import { getShopSettings } from "@/app/shared/shop-settings/api/get-shop-settings";
import { AUTH_ACCESS_TOKEN_COOKIE } from "@/app/shared/auth/constants/auth.constants";
import {
  buildCategory,
  buildProductDetails,
  buildVariation,
  PRODUCT_ID,
} from "@/test/fixtures/products";
import { cookieStore } from "@/test/mocks/next-headers";
import { buildTestAuthToken } from "@/test/utils/auth-token";
import { emptyResponse, getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { ALL_SHOP_FEATURES } from "@/test/utils/render";
import { createProductQuickOrderAction } from "./actions/create-product-quick-order";
import { createProductReviewAction } from "./actions/create-product-review";
import { getProductReviewAuthorAction } from "./actions/get-product-review-author";
import { getProductReviewsAction } from "./actions/get-product-reviews";
import { getProductReviews } from "./api/get-product-reviews";
import { buildProductBreadcrumbItemsHelper } from "./helpers/build-product-breadcrumb-items";
import { buildProductJsonLdHelper } from "./helpers/build-product-json-ld";
import { buildProductMetadataHelper } from "./helpers/build-product-metadata";
import { getProductByRouteParamHelper } from "./helpers/get-product-by-route-param";
import { validateProductReviewInputHelper } from "./helpers/validate-product-review-input";
import type { ProductReviewInput } from "./types/product-review.types";

vi.mock("@/app/shared/shop-settings/api/get-shop-settings", () => ({
  getShopSettings: vi.fn(),
}));

const REVIEW: ProductReviewInput = {
  productId: PRODUCT_ID,
  rating: 5,
  name: "Олена",
  advantages: "Смачно",
  drawbacks: "",
  comment: "Чудова сіль",
};

const REVIEWS_PAGE = { items: [], total: 0, page: 2, limit: 5, totalPages: 2 };

const signIn = () =>
  cookieStore.seed({ [AUTH_ACCESS_TOKEN_COOKIE]: buildTestAuthToken({ sub: "u1" }) });

beforeEach(() => {
  vi.mocked(getShopSettings).mockResolvedValue({
    features: ALL_SHOP_FEATURES,
  } as Awaited<ReturnType<typeof getShopSettings>>);
});

describe("createProductQuickOrderAction", () => {
  const input = { productId: PRODUCT_ID, name: " Олена ", phone: "+380 (99) 123-45-67" };

  it("sends a normalised order", async () => {
    const fetchMock = mockFetch(emptyResponse(201));

    await expect(createProductQuickOrderAction(input)).resolves.toEqual({ ok: true });
    expect(JSON.parse(String(getFetchCall(fetchMock).init?.body))).toEqual({
      productId: PRODUCT_ID,
      name: "Олена",
      phone: "+380991234567",
      shopId: "shop-test",
    });
  });

  it("rejects bad input, a disabled feature and failures", async () => {
    await expect(
      createProductQuickOrderAction(null as unknown as typeof input)
    ).resolves.toMatchObject({ status: 400 });
    await expect(
      createProductQuickOrderAction({ ...input, productId: "nope" })
    ).resolves.toMatchObject({ status: 400 });
    await expect(createProductQuickOrderAction({ ...input, phone: "12" })).resolves.toMatchObject({
      status: 400,
    });

    mockFetch(jsonResponse({ message: "Ні" }, { status: 422 }));
    await expect(createProductQuickOrderAction(input)).resolves.toMatchObject({ status: 422 });

    mockFetch(new Error("offline"));
    await expect(createProductQuickOrderAction(input)).resolves.toMatchObject({ status: 503 });

    vi.mocked(getShopSettings).mockResolvedValue({
      features: { ...ALL_SHOP_FEATURES, isOneClickPurchaseEnabled: false },
    } as Awaited<ReturnType<typeof getShopSettings>>);
    await expect(createProductQuickOrderAction(input)).resolves.toMatchObject({ status: 403 });
  });
});

describe("review actions", () => {
  it("validate the review input", () => {
    expect(validateProductReviewInputHelper(REVIEW)).toBeNull();
    expect(
      validateProductReviewInputHelper({
        ...REVIEW,
        rating: 0,
        name: "",
        advantages: "a".repeat(2001),
        drawbacks: "a".repeat(2001),
        comment: "a",
      })
    ).toEqual({
      rating: expect.any(String),
      name: expect.any(String),
      advantages: expect.any(String),
      drawbacks: expect.any(String),
      comment: expect.any(String),
    });
  });

  it("tell guests and signed-in authors apart", async () => {
    await expect(getProductReviewAuthorAction()).resolves.toEqual({
      isSignedIn: false,
      firstName: null,
    });

    signIn();
    mockFetch(jsonResponse({ fullName: "Коваль Олена", phoneNumber: null, birthday: null }));
    await expect(getProductReviewAuthorAction()).resolves.toEqual({
      isSignedIn: true,
      firstName: "Олена",
    });

    mockFetch(new Error("offline"));
    await expect(getProductReviewAuthorAction()).resolves.toEqual({
      isSignedIn: true,
      firstName: null,
    });
  });

  it("create a review signed with the profile name", async () => {
    await expect(createProductReviewAction(REVIEW)).resolves.toMatchObject({ status: 401 });
    await expect(
      createProductReviewAction(undefined as unknown as ProductReviewInput)
    ).resolves.toMatchObject({ status: 400 });

    signIn();
    const fetchMock = mockFetch(
      jsonResponse({ fullName: "Коваль Іван", phoneNumber: null, birthday: null }),
      emptyResponse(201)
    );

    await expect(createProductReviewAction(REVIEW)).resolves.toEqual({ ok: true });
    expect(JSON.parse(String(getFetchCall(fetchMock, 1).init?.body))).toEqual({
      shopId: "shop-test",
      productId: PRODUCT_ID,
      rating: 5,
      name: "Іван",
      comment: "Чудова сіль",
      advantages: "Смачно",
    });
  });

  it("report invalid input and backend failures", async () => {
    signIn();
    mockFetch(emptyResponse(404), jsonResponse({ message: "Ні" }, { status: 409 }));
    await expect(createProductReviewAction({ ...REVIEW, comment: "" })).resolves.toMatchObject({
      status: 400,
    });

    mockFetch(emptyResponse(404), jsonResponse({ message: "Ні" }, { status: 409 }));
    await expect(createProductReviewAction(REVIEW)).resolves.toMatchObject({ status: 409 });

    mockFetch(emptyResponse(404), new Error("offline"));
    await expect(createProductReviewAction(REVIEW)).resolves.toMatchObject({ status: 503 });
  });

  it("load further review pages", async () => {
    await expect(getProductReviewsAction("bad", 2)).resolves.toEqual({ ok: false, status: 400 });
    await expect(getProductReviewsAction(PRODUCT_ID, 0)).resolves.toEqual({
      ok: false,
      status: 400,
    });

    const fetchMock = mockFetch(jsonResponse(REVIEWS_PAGE));
    await expect(getProductReviewsAction(PRODUCT_ID, 2)).resolves.toEqual({
      ok: true,
      reviews: REVIEWS_PAGE,
    });
    expect(getFetchCall(fetchMock).url).toBe(
      `https://api.test/catalog/product-reviews-client/products/${PRODUCT_ID}?page=2&limit=5&shopId=shop-test`
    );

    mockFetch(emptyResponse(500));
    await expect(getProductReviewsAction(PRODUCT_ID, 2)).resolves.toEqual({
      ok: false,
      status: 500,
    });

    mockFetch(new Error("offline"));
    await expect(getProductReviewsAction(PRODUCT_ID, 2)).resolves.toEqual({
      ok: false,
      status: 503,
    });
  });

  it("fall back to no reviews on the page's first read", async () => {
    mockFetch(emptyResponse(500));

    await expect(getProductReviews(PRODUCT_ID)).resolves.toMatchObject({ items: [], total: 0 });
  });
});

describe("product page helpers", () => {
  it("resolve a product by slug or by id", async () => {
    const fetchMock = mockFetch(jsonResponse(buildProductDetails()));

    await getProductByRouteParamHelper(PRODUCT_ID);
    await getProductByRouteParamHelper("sea-salt");

    expect(getFetchCall(fetchMock, 0).url).toContain(PRODUCT_ID);
    expect(getFetchCall(fetchMock, 1).url).toContain("sea-salt");
  });

  it("build breadcrumbs with the category chain when it is known", async () => {
    mockFetch(
      jsonResponse({
        items: [
          buildCategory(),
          buildCategory({ id: "cat-2", slug: "phones", name: "Телефони", parentId: "cat-1" }),
        ],
      })
    );

    await expect(buildProductBreadcrumbItemsHelper("Сіль", "phones")).resolves.toEqual([
      { label: "Головна", href: "/" },
      { label: "Електроніка", href: "/catalog/electronics" },
      { label: "Телефони", href: "/catalog/phones" },
      { label: "Сіль" },
    ]);
    await expect(buildProductBreadcrumbItemsHelper("Сіль", "missing")).resolves.toHaveLength(2);
    await expect(buildProductBreadcrumbItemsHelper("Сіль")).resolves.toHaveLength(2);
  });

  it("build the JSON-LD and metadata", () => {
    const product = buildProductDetails({
      variations: [buildVariation({ available: false })],
    });

    expect(buildProductJsonLdHelper(product)).toMatchObject({
      "@type": "Product",
      name: "Морська сіль",
      description: "Опис товару",
      offers: { price: "150.00", availability: "https://schema.org/OutOfStock" },
    });
    expect(
      buildProductJsonLdHelper(buildProductDetails({ description: "" })).description
    ).toBeUndefined();

    const metadata = buildProductMetadataHelper(product, {
      siteName: "Ocean",
      description: "Магазин",
    });
    expect(JSON.stringify(metadata.title)).toContain("Морська сіль");
    expect(metadata.alternates?.canonical).toContain("/product/sea-salt");
  });
});
