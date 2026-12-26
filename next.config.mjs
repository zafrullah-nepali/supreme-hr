/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['@supreme/shared'],
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
