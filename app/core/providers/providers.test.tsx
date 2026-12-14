import { useMutation, useQuery } from "@tanstack/react-query";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/app/core/api/api-error";
import {
  API_ERROR_MESSAGES,
  API_ERROR_TOAST_TITLE,
  DEFAULT_API_ERROR_MESSAGE,
} from "@/app/core/api/constants/api.constants";
import { useAuthUser } from "@/app/shared/auth/hooks/use-auth-user";
import { useShopFeatures } from "@/app/shared/shop-settings/hooks/use-shop-features";
import { ALL_SHOP_FEATURES, TEST_AUTH_USER } from "@/test/utils/render";
import { AuthUserProvider } from "./auth-user-provider/auth-user-provider";
import { createQueryClient } from "./query-provider/helpers/create-query-client";
import { handleApiError } from "./query-provider/helpers/handle-api-error";
import { QueryProvider } from "./query-provider/query-provider";
import { ShopFeaturesProvider } from "./shop-features-provider/shop-features-provider";
import { TOAST_AUTO_DISMISS_MS } from "./toast-provider/constants/toast-provider.constants";
import { ToastProvider } from "./toast-provider/toast-provider";
import { toastStore } from "./toast-provider/toast-store";

vi.mock("@tanstack/react-query-devtools", () => ({ ReactQueryDevtools: () => null }));

afterEach(() => {
  toastStore.getSnapshot().forEach((toast) => toastStore.dismiss(toast.id));
  vi.useRealTimers();
});

describe("toastStore", () => {
  it("shows toasts and dismisses them after a delay", () => {
    vi.useFakeTimers();
    const id = toastStore.success("Saved", "All good");

    expect(toastStore.getSnapshot()).toEqual([
      expect.objectContaining({ id, variant: "success", title: "Saved" }),
    ]);

    vi.advanceTimersByTime(TOAST_AUTO_DISMISS_MS);
    expect(toastStore.getSnapshot()).toEqual([]);
  });
});

describe("ToastProvider", () => {
  it("renders active toasts and closes them on demand", async () => {
    render(
      <ToastProvider>
        <p>content</p>
      </ToastProvider>
    );

    act(() => {
      toastStore.error("Oops", "Something failed");
    });

    expect(screen.getByText("content")).toBeInTheDocument();
    expect(screen.getByText("Oops")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button"));
    expect(screen.queryByText("Oops")).not.toBeInTheDocument();
  });
});

describe("handleApiError", () => {
  it("toasts the ApiError message or a generic one", () => {
    handleApiError(new ApiError(404));
    handleApiError(new Error("boom"));

    expect(toastStore.getSnapshot().map(({ title, message }) => [title, message])).toEqual([
      [API_ERROR_TOAST_TITLE, API_ERROR_MESSAGES[404]],
      [API_ERROR_TOAST_TITLE, DEFAULT_API_ERROR_MESSAGE],
    ]);
  });
});

describe("createQueryClient", () => {
  it("creates independent clients that toast failed queries and mutations", async () => {
    const client = createQueryClient();

    expect(client).not.toBe(createQueryClient());

    await client
      .fetchQuery({ queryKey: ["x"], queryFn: () => Promise.reject(new ApiError(500)), retry: 0 })
      .catch(() => undefined);

    expect(toastStore.getSnapshot()).toHaveLength(1);
  });
});

const QueryConsumer = () => {
  const query = useQuery({ queryKey: ["value"], queryFn: async () => "loaded" });
  const mutation = useMutation({ mutationFn: async () => "done" });

  return (
    <button type="button" onClick={() => mutation.mutate()}>
      {query.data ?? "loading"} {mutation.data}
    </button>
  );
};

describe("QueryProvider", () => {
  it("provides a query client to its children", async () => {
    render(
      <QueryProvider>
        <QueryConsumer />
      </QueryProvider>
    );

    await waitFor(() => expect(screen.getByRole("button")).toHaveTextContent("loaded"));

    await userEvent.click(screen.getByRole("button"));
    await waitFor(() => expect(screen.getByRole("button")).toHaveTextContent("done"));
  });
});

const ContextConsumer = () => {
  const user = useAuthUser();
  const features = useShopFeatures();

  return (
    <p>
      {user.id} {String(features.isCouponsEnabled)}
    </p>
  );
};

describe("context providers", () => {
  it("hand the user and features to client components", () => {
    render(
      <ShopFeaturesProvider features={ALL_SHOP_FEATURES}>
        <AuthUserProvider user={TEST_AUTH_USER}>
          <ContextConsumer />
        </AuthUserProvider>
      </ShopFeaturesProvider>
    );

    expect(screen.getByText("user-1 true")).toBeInTheDocument();
  });

  it("refuse to read the user outside a provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);

    expect(() => render(<ContextConsumer />)).toThrow(/AuthUserProvider/);
  });
});
