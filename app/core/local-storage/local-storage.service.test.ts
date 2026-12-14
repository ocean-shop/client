import { describe, expect, it, vi } from "vitest";
import { localStorageService } from "./local-storage.service";

describe("localStorageService", () => {
  it("round-trips JSON values", () => {
    localStorageService.setItem("key", { a: 1 });

    expect(localStorageService.getItem("key", null)).toEqual({ a: 1 });

    localStorageService.removeItem("key");

    expect(localStorageService.getItem("key", "fallback")).toBe("fallback");
  });

  it("returns the fallback for hand-edited, unparsable values", () => {
    window.localStorage.setItem("key", "{broken");

    expect(localStorageService.getItem("key", [])).toEqual([]);
  });

  it("swallows quota and access errors", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("QuotaExceeded");
    });
    vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
      throw new Error("SecurityError");
    });

    expect(() => localStorageService.setItem("key", 1)).not.toThrow();
    expect(() => localStorageService.removeItem("key")).not.toThrow();
  });

  it("degrades to no-ops when storage is blocked", () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new Error("blocked");
    });
    const listener = vi.fn();

    expect(localStorageService.getItem("key", "fallback")).toBe("fallback");
    expect(() => localStorageService.setItem("key", 1)).not.toThrow();
    expect(() => localStorageService.removeItem("key")).not.toThrow();
    expect(localStorageService.subscribe("key", listener)).toBeTypeOf("function");
  });

  it("notifies subscribers about changes to their key from other tabs", () => {
    const listener = vi.fn();
    const unsubscribe = localStorageService.subscribe("cart", listener);

    window.dispatchEvent(new StorageEvent("storage", { key: "other" }));
    expect(listener).not.toHaveBeenCalled();

    window.dispatchEvent(new StorageEvent("storage", { key: "cart" }));
    window.dispatchEvent(new StorageEvent("storage", { key: null }));
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    window.dispatchEvent(new StorageEvent("storage", { key: "cart" }));
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
