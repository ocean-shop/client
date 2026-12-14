import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

/**
 * Unit tests (Vitest + React Testing Library, as recommended by the Next.js testing guide).
 * Tests sit next to the code they cover as `<name>.test.ts(x)`; shared mocks live in `test/`.
 */
export default defineConfig({
  plugins: [react()],
  // Resolves the `@/*` alias from tsconfig.json.
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    setupFiles: ["./test/setup.ts"],
    include: ["app/**/*.test.{ts,tsx}", "test/**/*.test.{ts,tsx}", "*.test.ts"],
    restoreMocks: true,
    unstubGlobals: true,
    unstubEnvs: true,
    // Server-only values every API URL constant is built from; never real endpoints.
    env: {
      API_BASE_URL: "https://api.test",
      SHOP_ID: "shop-test",
      SITE_URL: "https://shop.test",
    },
    coverage: {
      provider: "v8",
      // `json-summary` feeds the coverage table CI writes to the job summary.
      reporter: ["text-summary", "text", "html", "lcov", "json-summary"],
      include: ["app/**/*.{ts,tsx}", "proxy.ts"],
      exclude: [
        "**/*.test.{ts,tsx}",
        "**/*.d.ts",
        // Type-only and static-data files have no logic to cover.
        "**/types/**",
        "**/constants/**",
        // Route files stay thin (params, fetch, render one feature component); tests render them
        // to reach those components, but their own lines are not held to the threshold.
        "app/**/{page,layout,loading,error,not-found,template,default}.tsx",
        "app/**/route.{ts,tsx}",
        "app/core/fonts/**",
      ],
      thresholds: {
        statements: 70,
        branches: 70,
        functions: 70,
        lines: 70,
      },
    },
  },
});
