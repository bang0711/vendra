import { fileURLToPath } from "node:url"

import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // A self-contained server for the Docker image; traced from the monorepo root so the
  // workspace packages come along.
  output: "standalone",
  outputFileTracingRoot: fileURLToPath(new URL("../..", import.meta.url)),
  transpilePackages: ["@workspace/ui", "@workspace/api"],
  devIndicators: false,
  // No image here needs resizing (the logos are SVGs); the Dockerfile drops sharp from the build,
  // about 20 MB per app.
  images: { unoptimized: true },
  // Caddy compresses every reply (deployment/Caddyfile), with zstd when the browser takes it.
  compress: false,
}

export default nextConfig
