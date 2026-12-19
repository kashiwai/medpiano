import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ytimg.com",
      },
      {
        protocol: "https",
        hostname: "pub-*.r2.dev",
      },
    ],
  },
  experimental: {
    optimizePackageImports: ["framer-motion", "lucide-react"],
  },
  // 試写ページ（/movie/testscreen）の入口を index.html に向ける
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/movie/testscreen", destination: "/movie/testscreen/index.html" },
        { source: "/movie/testscreen02", destination: "/movie/testscreen02/index.html" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    const screening = [
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
      { key: "Cache-Control", value: "private, no-store" },
      { key: "X-Frame-Options", value: "DENY" },
    ];
    return [
      { source: "/movie/testscreen02/:path*", headers: screening },
      {
        source: "/movie/testscreen/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
          { key: "Cache-Control", value: "private, no-store" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
};

export default withNextIntl(nextConfig);
