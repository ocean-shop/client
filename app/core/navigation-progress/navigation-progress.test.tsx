import { act, render, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NavigationProgressReporter } from "./components/navigation-progress-reporter/navigation-progress-reporter";
import { useNavigationPendingCount } from "./hooks/use-navigation-pending-count";
import { useReportNavigationPending } from "./hooks/use-report-navigation-pending";
import { navigationProgressStore } from "./navigation-progress-store";

describe("navigationProgressStore", () => {
  it("counts pending transitions and never goes below zero", () => {
    expect(navigationProgressStore.getServerSnapshot()).toBe(0);

    navigationProgressStore.end();
    expect(navigationProgressStore.getSnapshot()).toBe(0);

    navigationProgressStore.start();
    expect(navigationProgressStore.getSnapshot()).toBe(1);
    navigationProgressStore.end();
  });

  it("is driven by reporting hooks and the reporter component", () => {
    const { result } = renderHook(() => useNavigationPendingCount());
    const report = renderHook(({ isPending }) => useReportNavigationPending(isPending), {
      initialProps: { isPending: false },
    });

    expect(result.current).toBe(0);

    report.rerender({ isPending: true });
    expect(result.current).toBe(1);

    const reporter = render(<NavigationProgressReporter />);
    expect(result.current).toBe(2);

    act(() => {
      reporter.unmount();
      report.rerender({ isPending: false });
    });
    expect(result.current).toBe(0);
  });
});
