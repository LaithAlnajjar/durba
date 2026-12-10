import { join } from 'node:path';
import type { NextConfig } from 'next';

const apiUrl = process.env.API_URL ?? 'http://127.0.0.1:4100';

const config: NextConfig = {
  transpilePackages: ['@lt/content', '@lt/viz'],
  turbopack: { root: join(import.meta.dirname, '../..') },
  poweredByHeader: false,
  // The browser only talks to this origin, so the session cookie stays first-party.
  rewrites: async () => [{ source: '/api/:path*', destination: `${apiUrl}/:path*` }],
};

export default config;
