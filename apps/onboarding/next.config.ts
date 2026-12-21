import { fileURLToPath } from "node:url"

import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // A self-contained server for the Docker image; traced from the monorepo root so the
  // workspace packages come along.
  output: "standalone",
  outputFileTracingRoot: fileURLToPath(new URL("../..", import.meta.url)),
  transpilePackages: ["@workspace/ui"],
  devIndicators: false,
  // No image here needs resizing (the logos are SVGs); the Dockerfile drops sharp from the build,
  // about 20 MB per app.
  images: { unoptimized: true },
}

export default nextConfig
