import type { NextConfig } from "next";
import {
  REMOTE_IMAGE_HOSTS,
  REMOTE_IMAGE_PROTOCOL,
} from "./app/core/images/constants/remote-image-hosts.constants";

/**
 * Set only by the Playwright dev server (`playwright.config.ts`). Never enable it in production:
 * the test proxy lets a request header redirect every server-side fetch to a local port.
 */
const isE2eTestProxy = process.env.E2E_TEST_PROXY === "true";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  experimental: {
    // The Tailwind bundle is ~10 KB, so inlining it removes the render-blocking stylesheet request.
    inlineCss: true,
    // Lets browser tests mock the backend calls Server Components and server actions make.
    testProxy: isE2eTestProxy,
  },
  // Own build folder, so the e2e server runs next to `npm run dev` (one `next dev` per folder),
  // and no dev-tools badge in the e2e screenshots.
  ...(isE2eTestProxy ? { distDir: ".next-e2e", devIndicators: false as const } : {}),
  images: {
    // Explicit hosts only, no wildcards; editable hero images are checked against the same list.
    remotePatterns: REMOTE_IMAGE_HOSTS.map((hostname) => ({
      protocol: REMOTE_IMAGE_PROTOCOL,
      hostname,
    })),
  },
};

export default nextConfig;
