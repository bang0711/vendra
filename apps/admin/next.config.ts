import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@workspace/ui"],
  cacheComponents: true,
  partialPrefetching: true,
  // Studio image uploads are capped at 2 MB in actions.ts; the default action body limit is 1 MB.
  experimental: { serverActions: { bodySizeLimit: "3mb" } },
}

export default nextConfig
