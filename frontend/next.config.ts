import type { NextConfig } from "next";

// Pet photos come from the WordPress media library.
const wordpressOrigin = new URL(process.env.GRAPHQL_URL ?? "http://localhost").origin;

const nextConfig: NextConfig = {
  // Bundle a minimal Node server into .next/standalone for the Docker image.
  output: "standalone",
  cacheComponents: true,
  // Changes clear these caches right away (updateTag in the actions, and
  // app/api/revalidate when WordPress changes something), so the times only
  // matter if that's ever missed. In seconds: stale = reused in the browser,
  // revalidate = refreshed in the background after, expire = dropped after.
  cacheLife: {
    /** One pet's own data. */
    pet: { stale: 5 * 60, revalidate: 30 * 60, expire: 24 * 60 * 60 },
    /** Pet lists and counts. */
    petList: { stale: 60, revalidate: 10 * 60, expire: 24 * 60 * 60 },
    /** Species and breeds. */
    petTerms: { stale: 5 * 60, revalidate: 30 * 60, expire: 24 * 60 * 60 },
  },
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
