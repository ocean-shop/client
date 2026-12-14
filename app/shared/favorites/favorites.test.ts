import { beforeEach, describe, expect, it, vi } from "vitest";
import { AUTH_ACCESS_TOKEN_COOKIE } from "@/app/shared/auth/constants/auth.constants";
import { buildProduct } from "@/test/fixtures/products";
import { cookieStore } from "@/test/mocks/next-headers";
import { buildTestAuthToken } from "@/test/utils/auth-token";
import { emptyResponse, getFetchCall, jsonResponse, mockFetch } from "@/test/utils/mock-fetch";
import { addFavoriteProductAction } from "./actions/add-favorite-product";
import { getFavoriteProductIdsAction } from "./actions/get-favorite-product-ids";
import { removeFavoriteProductAction } from "./actions/remove-favorite-product";

const FAVORITES_API = "https://api.test/catalog/favorites-client/u1";

const signIn = () => {
  cookieStore.seed({ [AUTH_ACCESS_TOKEN_COOKIE]: buildTestAuthToken({ sub: "u1" }) });
};

const page = (ids: string[], totalPages: number) =>
  jsonResponse({
    items: ids.map((id) => buildProduct({ id })),
    total: ids.length,
    page: 1,
    limit: 100,
    totalPages,
  });

describe("favorite actions", () => {
  it("refuse guests", async () => {
    const fetchMock = mockFetch(emptyResponse(201));

    await expect(addFavoriteProductAction("p1")).resolves.toEqual({ ok: false, status: 401 });
    await expect(removeFavoriteProductAction("p1")).resolves.toEqual({ ok: false, status: 401 });
    await expect(getFavoriteProductIdsAction()).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("add and remove a favourite for the session user", async () => {
    signIn();
    const fetchMock = mockFetch(emptyResponse(201), emptyResponse(500));

    await expect(addFavoriteProductAction("p1")).resolves.toEqual({ ok: true });
    await expect(removeFavoriteProductAction("p1")).resolves.toEqual({ ok: false, status: 500 });

    expect(getFetchCall(fetchMock).url).toBe(FAVORITES_API);
    expect(JSON.parse(String(getFetchCall(fetchMock).init.body))).toEqual({
      shopId: "shop-test",
      productId: "p1",
    });
    expect(getFetchCall(fetchMock, 1)).toMatchObject({
      url: `${FAVORITES_API}/p1`,
      init: { method: "DELETE" },
    });
  });

  it("collect ids across every page", async () => {
    signIn();
    const fetchMock = mockFetch(page(["a"], 3), page(["b"], 3), page(["c"], 3));

    await expect(getFavoriteProductIdsAction()).resolves.toEqual(["a", "b", "c"]);
    expect(getFetchCall(fetchMock, 2).url).toBe(
      `${FAVORITES_API}?page=3&limit=100&shopId=shop-test`
    );
  });
});

describe("favoritesStore", () => {
  const loadStore = async () => {
    vi.resetModules();
    vi.doMock("./actions/get-favorite-product-ids", () => ({
      getFavoriteProductIdsAction: vi.fn(),
    }));
    vi.doMock("./actions/add-favorite-product", () => ({ addFavoriteProductAction: vi.fn() }));
    vi.doMock("./actions/remove-favorite-product", () => ({
      removeFavoriteProductAction: vi.fn(),
    }));

    const { favoritesStore } = await import("./favorites-store");
    const ids = await import("./actions/get-favorite-product-ids");
    const add = await import("./actions/add-favorite-product");
    const remove = await import("./actions/remove-favorite-product");

    return {
      favoritesStore,
      getIds: vi.mocked(ids.getFavoriteProductIdsAction),
      add: vi.mocked(add.addFavoriteProductAction),
      remove: vi.mocked(remove.removeFavoriteProductAction),
    };
  };

  beforeEach(() => {
    vi.doUnmock("./actions/get-favorite-product-ids");
  });

  it("loads the ids once a heart subscribes", async () => {
    const { favoritesStore, getIds } = await loadStore();
    getIds.mockResolvedValue(["a"]);
    const listener = vi.fn();

    expect(favoritesStore.getServerState().status).toBe("idle");

    const unsubscribe = favoritesStore.subscribe(listener);
    favoritesStore.subscribe(vi.fn());
    await vi.waitFor(() => expect(favoritesStore.getState().status).toBe("ready"));

    expect(getIds).toHaveBeenCalledTimes(1);
    expect(favoritesStore.getState().ids.has("a")).toBe(true);
    expect(listener).toHaveBeenCalled();
    unsubscribe();
  });

  it("marks guests and refuses their toggles", async () => {
    const { favoritesStore, getIds } = await loadStore();
    getIds.mockResolvedValue(null);

    await expect(favoritesStore.toggle("a")).resolves.toEqual({ ok: false, status: 401 });
    expect(favoritesStore.getState().status).toBe("guest");
  });

  it("goes back to idle when loading fails", async () => {
    const { favoritesStore, getIds } = await loadStore();
    getIds.mockRejectedValue(new Error("offline"));

    favoritesStore.subscribe(vi.fn());
    await vi.waitFor(() => expect(getIds).toHaveBeenCalled());
    await vi.waitFor(() => expect(favoritesStore.getState().status).toBe("idle"));
  });

  it("toggles optimistically and rolls back refusals and errors", async () => {
    const { favoritesStore, getIds, add, remove } = await loadStore();
    getIds.mockResolvedValue(["a"]);

    remove.mockResolvedValueOnce({ ok: true });
    await expect(favoritesStore.toggle("a")).resolves.toEqual({ ok: true, isFavorite: false });
    expect(favoritesStore.getState().ids.has("a")).toBe(false);

    add.mockResolvedValueOnce({ ok: false, status: 500 });
    await expect(favoritesStore.toggle("a")).resolves.toEqual({ ok: false, status: 500 });
    expect(favoritesStore.getState().ids.has("a")).toBe(false);

    add.mockRejectedValueOnce(new Error("offline"));
    await expect(favoritesStore.toggle("a")).rejects.toThrow("offline");
    expect(favoritesStore.getState().ids.has("a")).toBe(false);
  });

  it("reloads after a reset only while hearts are mounted", async () => {
    const { favoritesStore, getIds } = await loadStore();
    getIds.mockResolvedValue(["a"]);

    favoritesStore.reset();
    expect(getIds).not.toHaveBeenCalled();

    favoritesStore.subscribe(vi.fn());
    await vi.waitFor(() => expect(favoritesStore.getState().status).toBe("ready"));

    favoritesStore.reset();
    expect(getIds).toHaveBeenCalledTimes(2);
  });
});
