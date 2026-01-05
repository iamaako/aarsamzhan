
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",  // Forces static HTML export (Perfect for Netlify)
  images: {
    unoptimized: true, // Required for static export
  },
  eslint: {
    ignoreDuringBuilds: true, // Prevents build failure on small lint errors
  },
};

export default nextConfig;
