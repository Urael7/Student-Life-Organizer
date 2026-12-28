import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  // API routes are handled natively by Next.js route handlers.
  serverExternalPackages: ['mongoose'],
  outputFileTracingRoot: path.join(__dirname),
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
        ],
      },
    ];
  },
};

export default nextConfig;
