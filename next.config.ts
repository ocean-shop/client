import type { NextConfig } from "next";
import {
  REMOTE_IMAGE_HOSTS,
  REMOTE_IMAGE_PROTOCOL,
} from "./app/core/images/constants/remote-image-hosts.constants";

const nextConfig: NextConfig = {
  /* config options here */
  reactCompiler: true,
  experimental: {
    // The Tailwind bundle is ~10 KB, so inlining it removes the render-blocking stylesheet request.
    inlineCss: true,
  },
  images: {
    // Explicit hosts only, no wildcards; editable hero images are checked against the same list.
    remotePatterns: REMOTE_IMAGE_HOSTS.map((hostname) => ({
      protocol: REMOTE_IMAGE_PROTOCOL,
      hostname,
    })),
  },
};

export default nextConfig;
