import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      // Legacy website routes (website + Learn are one project now)
      { source: "/services/orynez-learn", destination: "/learn", permanent: true },
      { source: "/services", destination: "/contact", permanent: false },
      // Per-product detail pages removed; send all /products/* paths to /products
      { source: "/products/:slug+", destination: "/products", permanent: true },
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
      { protocol: "https", hostname: "drive.google.com" },
    ],
  },
};

export default nextConfig;
