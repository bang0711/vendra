import { fileURLToPath } from "node:url"

import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // A self-contained server for the Docker image; traced from the monorepo root so the
  // workspace packages come along.
  output: "standalone",
  outputFileTracingRoot: fileURLToPath(new URL("../..", import.meta.url)),
  transpilePackages: ["@workspace/ui", "@workspace/api"],
  devIndicators: false,
}

export default nextConfig
