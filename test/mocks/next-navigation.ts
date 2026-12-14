import { vi } from "vitest";

/** The router every `useRouter()` call returns, so tests can assert on navigation. */
export const mockRouter = {
  push: vi.fn(),
  replace: vi.fn(),
  refresh: vi.fn(),
  back: vi.fn(),
  forward: vi.fn(),
  prefetch: vi.fn(),
};

export const navigationState = {
  pathname: "/",
  searchParams: new URLSearchParams(),
};

/** Thrown by the mocked `redirect()` / `notFound()` so tests can assert where control went. */
export class NavigationSignal extends Error {
  constructor(
    readonly kind: "redirect" | "permanentRedirect" | "notFound",
    readonly url?: string
  ) {
    super(url ? `${kind}:${url}` : kind);
  }
}

export const resetNextNavigationMock = () => {
  Object.values(mockRouter).forEach((fn) => fn.mockReset());
  navigationState.pathname = "/";
  navigationState.searchParams = new URLSearchParams();
};
