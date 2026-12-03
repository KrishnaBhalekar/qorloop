import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // The home folder has its own package-lock.json; pin the workspace root to this project
  // (for both the production build and the Turbopack dev server).
  outputFileTracingRoot: path.join(__dirname),
  turbopack: { root: path.join(__dirname) },
  experimental: {
    // Only compile/bundle the parts of Motion the page actually imports.
    optimizePackageImports: ["motion"],
  },
};

export default nextConfig;
