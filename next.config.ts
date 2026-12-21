import type {NextConfig} from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Dev only: let other devices on the local network (e.g. a phone at this
  // address) load the dev server's assets. No effect on production builds.
  allowedDevOrigins: ['192.168.0.20'],
};

export default nextConfig;
