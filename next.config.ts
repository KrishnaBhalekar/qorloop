import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // The home folder has its own package-lock.json; pin the workspace root to this project
  // (for both the production build and the Turbopack dev server).
  outputFileTracingRoot: path.join(__dirname),
  turbopack: { root: path.join(__dirname) },
  images: {
    // AVIF first (smallest), WebP fallback. q90 is used for the dashboard screenshots so their text stays sharp.
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
  },
  experimental: {
    // Only compile/bundle the parts of Motion the page actually imports.
    optimizePackageImports: ["motion"],
  },
};

export default nextConfig;
