import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // PGlite (local development only) loads its own WASM files, so don't bundle it.
  serverExternalPackages: ['@electric-sql/pglite'],
  poweredByHeader: false,
  agentRules: false, // stop `next dev` writing AGENTS.md into the repository
  // lib/db.ts reads the schema at runtime, so ship it with the server functions.
  outputFileTracingIncludes: { '/*': ['./db/schema.sql'] },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'same-origin' },
          { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        ],
      },
    ];
  },
};

export default nextConfig;
