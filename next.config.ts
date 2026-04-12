import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
  allowedDevOrigins: ['loverless-nida-fernier.ngrok-free.dev'],
};

export default nextConfig;
