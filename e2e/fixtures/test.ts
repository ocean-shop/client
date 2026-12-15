import { mkdirSync } from "node:fs";
import path from "node:path";
import { expect, test as base } from "next/experimental/testmode/playwright";
import {
  E2E_CAPTURE_HIDDEN_STYLE,
  E2E_IGNORED_CONSOLE_ERRORS,
  E2E_SCREENSHOTS_DIR,
} from "../constants/e2e.constants";
import { signIn } from "../mocks/auth.mock";
import { mockLayout } from "../mocks/layout.mock";
import type { ApiMock, E2eUser } from "../types/e2e.types";
import { createApiMock } from "./api-mock";

type E2eOptions = {
  /** Signed-in client, or null for a guest (default). Override with `test.use({ user: E2E_CLIENT })`. */
  user: E2eUser | null;
};

type ConsoleGuard = {
  allow: (patterns: RegExp[]) => void;
};

type E2eFixtures = {
  /** The mocked backend. Auto: installed for every test, so no test ever reaches a real server. */
  api: ApiMock;
  /** Auto: fails the test on console errors and uncaught exceptions. */
  consoleGuard: ConsoleGuard;
  /** Console errors matching these patterns don't fail this test (e.g. an expected 500). */
  allowConsoleErrors: (...patterns: RegExp[]) => void;
  /**
   * Full-page screenshot of the current state, for the visual review and the PR.
   * Name it after what it shows: `capture('empty-cart')`, `capture('checkout-errors')`.
   */
  capture: (name: string) => Promise<void>;
};

const slug = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9а-яіїєґ]+/gi, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);

export const test = base.extend<E2eOptions & E2eFixtures>({
  user: [null, { option: true }],

  api: [
    async ({ next, context, user }, provide) => {
      const api = createApiMock();
      mockLayout(api);
      next.onFetch((request) => api.handle(request));

      if (user) await signIn(context, user);

      await provide(api);

      expect(api.unmocked, "API requests without a mock (add them with api.get/post/…)").toEqual(
        []
      );
    },
    { auto: true },
  ],

  consoleGuard: [
    async ({ page }, provide) => {
      const allowed: RegExp[] = [...E2E_IGNORED_CONSOLE_ERRORS];
      const errors: string[] = [];
      const isAllowed = (text: string) => allowed.some((pattern) => pattern.test(text));

      page.on("console", (message) => {
        if (message.type() !== "error") return;

        const text = `${message.text()} (${message.location().url})`;

        if (!isAllowed(text)) errors.push(text);
      });
      page.on("pageerror", (error) => {
        if (!isAllowed(error.message)) errors.push(`Uncaught: ${error.message}`);
      });

      await provide({ allow: (patterns) => allowed.push(...patterns) });

      expect(errors, "console errors / uncaught exceptions in the browser").toEqual([]);
    },
    { auto: true },
  ],

  allowConsoleErrors: async ({ consoleGuard }, provide) => {
    await provide((...patterns) => consoleGuard.allow(patterns));
  },

  capture: async ({ page }, provide, testInfo) => {
    const project = testInfo.project.name;
    const prefix = [path.basename(testInfo.file, ".e2e.ts"), slug(testInfo.title), project].join(
      "--"
    );
    mkdirSync(E2E_SCREENSHOTS_DIR, { recursive: true });

    await provide(async (name) => {
      await page.evaluate(() => document.fonts.ready);
      const file = path.join(E2E_SCREENSHOTS_DIR, `${prefix}--${slug(name)}.png`);
      const body = await page.screenshot({
        path: file,
        fullPage: true,
        animations: "disabled",
        caret: "hide",
        style: E2E_CAPTURE_HIDDEN_STYLE,
      });
      await testInfo.attach(name, { body, contentType: "image/png" });
    });
  },
});

export { expect };
