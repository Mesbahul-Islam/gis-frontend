import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/proxy/:path*",
        destination: `${process.env.NEXT_PUBLIC_GARDEN_API_URL || "https://puutarhakanta-api.onrender.com"}/:path*`,
      },
    ];
  },
};

export default nextConfig;
