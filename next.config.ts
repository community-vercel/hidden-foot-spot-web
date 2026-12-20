import type { NextConfig } from "next";

// Browser API calls go to /api-proxy/*, handled by
// src/app/api-proxy/[...path]/route.ts. That route forwards them to the
// upstream API from NEXT_PUBLIC_API_BASE_URL (see .env) without the browser
// Origin header, so the API host does not need to allow this site in CORS.
const nextConfig: NextConfig = {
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
