---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
  - "test/**"
  - "vitest.config.mts"
---

# Unit testing rules — Vitest + React Testing Library

Unit tests run in jsdom (`npm run test`, `npm run test:coverage`). Coverage must stay at or above 70%
for statements, branches, functions and lines (`vitest.config.mts`); types, constants and route files
(`page`, `layout`, `loading`, …) are excluded from it.

## Layout

- Tests sit next to the code they cover as `<name>.test.ts(x)`. Most features keep **one test file per
  module** that covers its components, helpers, hooks, actions and `api/` reads together
  (`app/(pages)/cabinet/cabinet.test.tsx`, `app/shared/auth/actions/auth-actions.test.ts`). Add to the
  existing file of the module before creating a new one.
- Import `describe`, `it`, `expect`, `vi` from `vitest` explicitly (no globals).
- `test/setup.ts` mocks `next/headers`, `next/navigation`, `next/cache` and `next/image` for every
  test and resets them between tests. Don't edit it, and don't re-mock those modules in a test.

## Helpers (`test/`)

| Need                                                                              | Use                                                                                                                                                                                                               |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Render a client component with providers (query client, shop features, auth user) | `renderWithProviders(ui, { features?, user?, queryClient? })` from `@/test/utils/render`; returns `user` (user-event) too. `user: null` for a guest.                                                              |
| Answer `fetch` (server reads, server actions)                                     | `mockFetch(jsonResponse(body), emptyResponse(500), new TypeError(...))` from `@/test/utils/mock-fetch`; each call takes the next response, the last repeats. `getFetchCall(fetchMock, i)` gives the URL and init. |
| Render a page that nests async Server Components                                  | `render(await resolveAsyncTree(await Page(props)))` from `@/test/utils/resolve-async-tree`                                                                                                                        |
| Signed-in server code                                                             | `cookieStore.set(AUTH_ACCESS_TOKEN_COOKIE, buildTestAuthToken({ sub: "user-1", ... }))` (`@/test/mocks/next-headers`, `@/test/utils/auth-token`)                                                                  |
| Redirects / `notFound()`                                                          | they throw a `NavigationSignal` (`@/test/mocks/next-navigation`): `await expect(Page(props)).rejects.toMatchObject({ kind: "redirect", url })`                                                                    |
| Router and URL state                                                              | `mockRouter`, `navigationState.pathname` / `.searchParams` from `@/test/mocks/next-navigation`                                                                                                                    |
| Sample data                                                                       | builders in `test/fixtures/` (`buildProduct`, `buildProductDetails`, `buildCartItem`, `buildUserOrder`, …): add new builders there                                                                                |

## Writing a test

- Test behaviour through the public surface: rendered output and user events for components, return
  values for helpers and actions, the `fetch` call (URL, method, body) for code that talks to the API.
- Query elements as the user does: `getByRole`, `getByLabelText`, `getByText` with texts imported from
  the module's `constants/`; no class or test-id selectors.
- Server actions: cover the success result, the failure result (`{ ok: false, status }`), every
  rejected input (bad types, too long, out of range), the unauthorized case and a disabled shop
  feature flag where the action checks one.
- Mock a collaborator with `vi.mock` only when it is a boundary (a server action called from a client
  component, a store); never mock the unit under test.
- Every branch of a component: empty, error, loading and success states.
- Deterministic: no real timers or dates without `vi.useFakeTimers()` / `vi.setSystemTime()`, no network.
