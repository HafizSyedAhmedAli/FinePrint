import type { NextConfig } from 'next';

// Where the Spring Boot API lives. Read when `next build` / `next dev` starts, so in Docker it is
// passed as a build argument.
const backendUrl = process.env.BACKEND_URL ?? 'http://localhost:8080';

const nextConfig: NextConfig = {
  // Standalone output is only needed for the Docker image.
  output: process.env.BUILD_STANDALONE === 'true' ? 'standalone' : undefined,
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    // Uploads pass through this proxy. Its default cap is 10 MB, which would cut off a PDF at the
    // 10 MB limit (the multipart envelope adds a few hundred bytes). The backend sets the real limit.
    proxyClientMaxBodySize: '12mb',
  },
  // The browser only talks to this origin; /api/* is forwarded to Spring. One origin means no CORS
  // and the SameSite=Strict auth cookies work as intended.
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${backendUrl}/api/:path*` }];
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          // Browsers only honour this over HTTPS, so it does nothing on plain http://localhost.
          { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
        ],
      },
    ];
  },
};

export default nextConfig;
