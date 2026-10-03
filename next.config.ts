import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // API routes are handled natively by Next.js route handlers.
  serverExternalPackages: ['mongoose'],
  outputFileTracingRoot: path.join(__dirname),
};

export default nextConfig;
