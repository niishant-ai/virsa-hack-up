/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true,
  },
  experimental: {
    serverComponentsExternalPackages: ["@electric-sql/pglite", "bcryptjs"],
  },
};

export default nextConfig;
