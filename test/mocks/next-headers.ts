import { vi } from "vitest";

type MockCookie = { name: string; value: string };

/**
 * In-memory stand-in for the `cookies()` store of `next/headers`. Tests seed it with
 * `cookieStore.seed({...})` and assert on `cookieStore.set` / `cookieStore.delete`.
 */
const createMockCookieStore = () => {
  const values = new Map<string, string>();

  const store = {
    get: vi.fn((name: string): MockCookie | undefined =>
      values.has(name) ? { name, value: values.get(name) as string } : undefined
    ),
    has: vi.fn((name: string) => values.has(name)),
    set: vi.fn((name: string, value: string) => {
      values.set(name, value);
    }),
    delete: vi.fn((name: string) => {
      values.delete(name);
    }),
    seed: (entries: Record<string, string>) => {
      Object.entries(entries).forEach(([name, value]) => values.set(name, value));
    },
    reset: () => {
      values.clear();
    },
  };

  return store;
};

export const cookieStore = createMockCookieStore();

/** Request headers returned by `headers()`; replace entries per test with `requestHeaders.set`. */
export const requestHeaders = new Headers();

export const resetNextHeadersMock = () => {
  cookieStore.reset();
  [...requestHeaders.keys()].forEach((key) => requestHeaders.delete(key));
};
