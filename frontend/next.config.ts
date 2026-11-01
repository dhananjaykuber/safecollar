import type { NextConfig } from "next";

// Pet photos come from the WordPress media library.
const wordpressOrigin = new URL(process.env.GRAPHQL_URL ?? "http://localhost").origin;

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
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
