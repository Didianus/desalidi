import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  reactStrictMode: false,
  turbopack: {
    root: "/home/z/my-project",
  },
  allowedDevOrigins: [
    "preview-chat-ecb3ee8c-4d8d-4308-a676-523fc635afa8.space-z.ai",
    "*.space-z.ai",
  ],
};

export default nextConfig;
