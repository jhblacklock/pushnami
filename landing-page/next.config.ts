import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  optimizePackageImports: ['lucide-react'],
};

export default nextConfig;
