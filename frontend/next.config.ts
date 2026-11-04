import type { NextConfig } from "next";

// Pet photos come from the WordPress media library.
const wordpressOrigin = new URL(process.env.GRAPHQL_URL ?? "http://localhost").origin;

const nextConfig: NextConfig = {
  // Bundle a minimal Node server into .next/standalone for the Docker image.
  output: "standalone",
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // Pet photos (up to 1 MB) plus the other fields exceed the default 1 MB limit.
    serverActions: { bodySizeLimit: "2mb" },
  },
  images: {
    remotePatterns: [new URL(`${wordpressOrigin}/wp-content/uploads/**`)],
    // Local WP site (*.local) resolves to 127.0.0.1, which Next blocks by default.
    dangerouslyAllowLocalIP: process.env.NODE_ENV === "development",
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
