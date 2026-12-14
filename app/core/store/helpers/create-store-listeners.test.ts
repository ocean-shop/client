import { describe, expect, it, vi } from "vitest";
import { createStoreListeners } from "./create-store-listeners";

describe("createStoreListeners", () => {
  it("notifies every subscriber until it unsubscribes", () => {
    const { emit, subscribe } = createStoreListeners();
    const first = vi.fn();
    const second = vi.fn();

    const unsubscribeFirst = subscribe(first);
    subscribe(second);
    emit();

    unsubscribeFirst();
    emit();

    expect(first).toHaveBeenCalledTimes(1);
    expect(second).toHaveBeenCalledTimes(2);
  });
});
