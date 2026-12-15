---
paths:
  - "e2e/**/*.ts"
  - "playwright.config.ts"
---

# Browser (e2e) testing rules — Playwright

Browser tests run the real storefront (`next dev` on port 4302, build folder `.next-e2e`) in Chromium
against a **mocked backend**: no API, database or secrets. Every test runs twice, as `desktop`
(1440×900) and `mobile` (390×844). They check what the user sees and capture screenshots for the
visual review and the PR.

## How the mocking works

Most backend calls happen on the Next server (Server Components, server actions, `proxy.ts`), where
`page.route` can't see them. The e2e server runs with Next's experimental **test proxy**
(`E2E_TEST_PROXY=true` turns on `experimental.testProxy` in `next.config.ts`; never in production):
every server-side `fetch` made while rendering a test's request is handed back to that test, and the
`api` fixture answers it. Tests stay isolated and parallel; Next's data cache is off in this mode.
The server's `API_BASE_URL` is `http://api.e2e.test`, a host that doesn't exist.

## Layout

```
playwright.config.ts            # dev server, viewports, locale uk-UA, reporters
e2e/
├─ constants/e2e.constants.ts   # port, fake server env, cookies, ignored console errors (guard rails: don't edit in agent runs)
├─ fixtures/                    # test fixture + api mock                                (guard rails: don't edit in agent runs)
├─ types/e2e.types.ts           # mock and user types                                    (guard rails: don't edit in agent runs)
├─ mocks/<feature>.mock.ts      # reusable mock builders and sample data per feature
└─ specs/<feature>.e2e.ts       # one file per page/feature
```

## Writing a test

- Import `test` and `expect` from `../fixtures/test`, never from `@playwright/test`.
- Tests run as a guest by default. `test.use({ user: E2E_CLIENT })` (from `../mocks/auth.mock`) signs
  the browser in with httpOnly token cookies, so `proxy.ts`, `requireAuthUser` and `authFetch` see a
  session.
- **Mock every backend call the page makes** with `api.get/post/put/patch/delete(path, reply)`; paths
  are relative to `API_BASE_URL`, may contain `:params`, and ignore the query string (assert it with
  `api.callsTo(path)[0].query`). A request without a mock answers 501 and fails the test with its
  method and path, because the storefront would otherwise quietly render a fallback. The root layout's
  calls (shop settings, categories, page content) are mocked by default in `mocks/layout.mock.ts`;
  page helpers such as `mockHomePage` and `mockCabinetOverview` cover a whole page.
- Mock shapes follow the backend's OpenAPI schema (`${API_BASE_URL}/docs-json`; in the agent pipeline
  `.agent/run/openapi.json`) and the app's `types/`. Put reusable builders and sample data in
  `e2e/mocks/<feature>.mock.ts`.
- A reply is `{ status?, body?, headers?, delayMs? }` or a function of `{ params, query, body, request }`;
  register a later mock to override an earlier one. Assert what the app sent with
  `api.callsTo(path, method)`, including calls made by server actions.
- Product images on the allow-listed hosts (`res.cloudinary.com`, `images.unsplash.com`) are answered
  with a 1×1 PNG automatically; use `buildE2eImage(id)`.
- Find elements as the user does: `getByRole`, `getByLabel`, `getByText` with texts from the
  `constants/` files (import them from `app/…`). No CSS/class selectors, no `waitForTimeout`: use
  web-first assertions (`await expect(locator).toBeVisible()`).
- Desktop and mobile differ below `lg` (mobile header, bottom tab bar, sheets). Write locators that
  work on both, or branch on `test.info().project.name === "mobile"`.
- **Every console error and uncaught exception fails the test** (hydration errors included). For an
  expected one call `allowConsoleErrors(/pattern/)` in that test only.

## Screenshots

- Call `await capture('<state>')` once the state is fully rendered (after an assertion on its content):
  default, empty, error, drawer/modal open, validation errors, after a successful action.
- Files go to `test-results/screenshots/` (`.agent/run/screenshots/` in the agent pipeline), named
  `<file>--<test title>--<desktop|mobile>--<state>.png`. Name tests and states so the file name says
  what it shows.
- Captures are full-page. The TanStack Query devtools button and closed off-canvas dialogs are hidden
  in them; the fixed bottom tab bar appears where the first screen ended.
- Screenshots are for human and AI review, not pixel comparison: there are no baseline images.

## Commands

- `npm run e2e` — all browser tests (starts the e2e dev server itself; it can run next to `npm run dev`).
- `npx playwright test e2e/specs/home.e2e.ts --project=desktop` — one file, one viewport; add
  `--headed` or `--ui` to watch it.
- First time on a machine: `npx playwright install chromium`.
