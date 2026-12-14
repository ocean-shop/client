import { act, fireEvent, render, renderHook } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useBodyScrollLock } from "./use-body-scroll-lock";
import { useDebouncedValue } from "./use-debounced-value";
import { useEscapeKey } from "./use-escape-key";
import { useIsHydrated } from "./use-is-hydrated";
import { useOutsidePointerDown } from "./use-outside-pointer-down";

afterEach(() => {
  vi.useRealTimers();
});

describe("useBodyScrollLock", () => {
  it("locks body scrolling while enabled and restores it afterwards", () => {
    document.body.style.overflow = "auto";
    const { rerender } = renderHook(({ enabled }) => useBodyScrollLock(enabled), {
      initialProps: { enabled: true },
    });

    expect(document.body.style.overflow).toBe("hidden");

    rerender({ enabled: false });
    expect(document.body.style.overflow).toBe("auto");
  });
});

describe("useDebouncedValue", () => {
  it("only updates after the value settles", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(({ value }) => useDebouncedValue(value, 300), {
      initialProps: { value: "a" },
    });

    rerender({ value: "ab" });
    expect(result.current).toBe("a");

    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(result.current).toBe("ab");
  });
});

describe("useEscapeKey", () => {
  it("calls the handler on Escape only while enabled", () => {
    const onEscape = vi.fn();
    const { rerender } = renderHook(({ enabled }) => useEscapeKey(onEscape, enabled), {
      initialProps: { enabled: true },
    });

    fireEvent.keyDown(document, { key: "Enter" });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onEscape).toHaveBeenCalledTimes(1);

    rerender({ enabled: false });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onEscape).toHaveBeenCalledTimes(1);
  });
});

describe("useIsHydrated", () => {
  it("is true once rendered on the client", () => {
    expect(renderHook(() => useIsHydrated()).result.current).toBe(true);
  });
});

type OutsideHarnessProps = { onOutside: () => void; enabled: boolean };

const OutsideHarness = ({ onOutside, enabled }: OutsideHarnessProps) => {
  const ref = useRef<HTMLDivElement>(null);
  useOutsidePointerDown(ref, onOutside, enabled);

  return (
    <div>
      <div ref={ref} data-testid="inside" />
      <div data-testid="outside" />
    </div>
  );
};

describe("useOutsidePointerDown", () => {
  it("fires for pointers outside the element only", () => {
    const onOutside = vi.fn();
    const { getByTestId, rerender } = render(<OutsideHarness onOutside={onOutside} enabled />);

    fireEvent.pointerDown(getByTestId("inside"));
    expect(onOutside).not.toHaveBeenCalled();

    fireEvent.pointerDown(getByTestId("outside"));
    expect(onOutside).toHaveBeenCalledTimes(1);

    rerender(<OutsideHarness onOutside={onOutside} enabled={false} />);
    fireEvent.pointerDown(getByTestId("outside"));
    expect(onOutside).toHaveBeenCalledTimes(1);
  });
});
