import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  // The home folder has its own package-lock.json; pin the workspace root to this project.
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
