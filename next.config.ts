import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Multi-image product uploads go through server actions.
      bodySizeLimit: "8mb",
    },
  },
};

export default nextConfig;
