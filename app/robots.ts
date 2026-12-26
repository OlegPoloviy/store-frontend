import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/i18n/seo";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard", "/products-managment", "/categories-managment"] },
    sitemap: (await siteOrigin()) + "/sitemap.xml",
  };
}
