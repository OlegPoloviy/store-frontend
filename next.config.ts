import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async rewrites() {
    const apiUrl = (
      process.env.API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      process.env.NEXT_PUBLIC_API_DEPLOY_URL ||
      "http://localhost:3001"
    ).replace(/\/$/, "");

    return {
      beforeFiles: [
        { source: "/sitemap-:lang(en|de|fr|it|pl).xml", destination: "/sitemaps/:lang.xml" },
        { source: "/:locale(en|de|fr|pl|it)", destination: "/" },
        {
          source: "/:locale(en|de|fr|pl|it)/:section(products|categories|about|contact|privacy|terms|returns|shipping-payment|cart|login|register|user)/:path*",
          destination: "/:section/:path*",
        },
      ],
      afterFiles: [
        {
          source: "/feeds/google-shopping.xml",
          destination: "/feeds/google-shopping-en.xml",
        },
        {
          source: "/api/backend/:path*",
          destination: `${apiUrl}/:path*`,
        },
      ],
      fallback: [],
    };
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "example.com",
        port: "",
        pathname: "/images/**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "3001",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "internet-store-bucket.s3.amazonaws.com",
        port: "",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "internet-store-bucket.s3.us-east-2.amazonaws.com",
        port: "",
        pathname: "/**",
      },
    ],
    unoptimized: true,
  },
};

export default nextConfig;
