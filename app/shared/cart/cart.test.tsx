import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { toastStore } from "@/app/core/providers/toast-provider/toast-store";
import {
  buildCartItem,
  buildProductDetails,
  buildVariation,
  PRODUCT_ID,
  VARIATION_ID,
} from "@/test/fixtures/products";
import { cartStore } from "./cart-store";
import { CART_STORAGE_KEY } from "./constants/cart.constants";
import { buildCartItemHelper } from "./helpers/build-cart-item";
import { calculateCartTotalsHelper } from "./helpers/calculate-cart-totals";
import { clampCartItemQuantityHelper } from "./helpers/clamp-cart-item-quantity";
import { notifyCartItemAddedHelper } from "./helpers/notify-cart-item-added";
import { parseCartItemsHelper } from "./helpers/parse-cart-items";
import { useCartItems } from "./hooks/use-cart-items";
import { useCartOpen } from "./hooks/use-cart-open";
import { useCartQuantity } from "./hooks/use-cart-quantity";
import type { CartItem } from "./types/cart.types";

const itemInput = (() => {
  const item: Partial<CartItem> = buildCartItem();
  delete item.quantity;

  return item as Omit<CartItem, "quantity">;
})();

afterEach(() => {
  act(() => {
    cartStore.clear();
    cartStore.close();
  });
  toastStore.getSnapshot().forEach((toast) => toastStore.dismiss(toast.id));
});

describe("cart helpers", () => {
  it("clamps quantities to the allowed range", () => {
    expect(clampCartItemQuantityHelper(0)).toBe(1);
    expect(clampCartItemQuantityHelper(5)).toBe(5);
    expect(clampCartItemQuantityHelper(500)).toBe(99);
  });

  it("drops stored lines that are not cart items", () => {
    const valid = buildCartItem();

    expect(parseCartItemsHelper("nope")).toEqual([]);
    expect(
      parseCartItemsHelper([
        valid,
        null,
        { ...valid, quantity: 0 },
        { ...valid, quantity: 1.5 },
        { ...valid, productSlug: 1 },
        { ...valid, price: 200 },
      ])
    ).toEqual([valid]);
  });

  it("totals the cart, ignoring old prices that are not higher", () => {
    expect(
      calculateCartTotalsHelper([
        buildCartItem({ quantity: 2 }),
        buildCartItem({ price: "100", oldPrice: "50" }),
        buildCartItem({ price: "10", oldPrice: null }),
      ])
    ).toEqual({ quantity: 4, subtotal: 610, discount: 100, total: 510 });
  });

  it("snapshots the chosen offer as a cart line", () => {
    const product = buildProductDetails({
      variations: [buildVariation(), buildVariation({ id: "v2", title: null, name: "Big" })],
    });

    expect(
      buildCartItemHelper(product, {
        id: VARIATION_ID,
        sku: "S",
        price: "1",
        oldPrice: null,
        available: true,
        images: [],
      })
    ).toMatchObject({
      id: VARIATION_ID,
      productId: PRODUCT_ID,
      variationLabel: "Мала",
      image: null,
    });
    expect(
      buildCartItemHelper(product, {
        id: "v2",
        sku: null,
        price: "1",
        oldPrice: null,
        available: true,
        images: [{ id: "i", url: "u", alt: null }],
      })
    ).toMatchObject({ variationLabel: "Big", image: "u" });
    expect(
      buildCartItemHelper(buildProductDetails(), {
        id: PRODUCT_ID,
        sku: null,
        price: "1",
        oldPrice: null,
        available: true,
        images: [],
      }).variationLabel
    ).toBeNull();
  });
});

describe("cartStore", () => {
  it("adds, merges, updates and removes lines, persisting them", () => {
    cartStore.add(itemInput, 2);
    cartStore.add({ ...itemInput, price: "180.00" }, 3);

    expect(cartStore.getItems()).toEqual([{ ...itemInput, price: "180.00", quantity: 5 }]);
    expect(JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) ?? "[]")).toHaveLength(1);

    cartStore.add({ ...itemInput, id: "other" }, 1);
    cartStore.setQuantity(PRODUCT_ID, 120);
    expect(cartStore.getItems().map((item) => item.quantity)).toEqual([99, 1]);

    cartStore.remove("other");
    expect(cartStore.getItems()).toHaveLength(1);
  });

  it("exposes empty, closed server snapshots", () => {
    expect(cartStore.getServerItems()).toEqual([]);
    expect(cartStore.getServerIsOpen()).toBe(false);
  });

  it("drives the cart hooks and follows other tabs", () => {
    const items = renderHook(() => useCartItems());
    const quantity = renderHook(() => useCartQuantity());
    const open = renderHook(() => useCartOpen());

    act(() => {
      cartStore.add(itemInput, 2);
      cartStore.open();
    });

    expect(items.result.current).toHaveLength(1);
    expect(quantity.result.current).toBe(2);
    expect(open.result.current).toBe(true);

    act(() => {
      window.localStorage.setItem(
        CART_STORAGE_KEY,
        JSON.stringify([buildCartItem({ quantity: 7 })])
      );
      window.dispatchEvent(new StorageEvent("storage", { key: CART_STORAGE_KEY }));
    });

    expect(quantity.result.current).toBe(7);

    items.unmount();
    quantity.unmount();
    open.unmount();
  });
});

describe("notifyCartItemAddedHelper", () => {
  it("offers shortcuts into the cart and checkout", () => {
    notifyCartItemAddedHelper("Сіль", 2);

    const [toast] = toastStore.getSnapshot();
    expect(toast).toMatchObject({ variant: "success", message: "Сіль — 2 шт." });

    toast.actions?.[0].onClick();
    expect(cartStore.getIsOpen()).toBe(true);
    expect(toastStore.getSnapshot()).toHaveLength(0);

    notifyCartItemAddedHelper("Сіль", 1);
    const [second] = toastStore.getSnapshot();
    expect(second.actions?.[1].href).toBe("/checkout");
    second.actions?.[1].onClick();
    expect(toastStore.getSnapshot()).toHaveLength(0);
  });
});
