import { supportedLocales } from "@/lib/i18n/config";
import type { MetadataRoute } from "next";
import { siteOrigin } from "@/lib/i18n/seo";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const origin = await siteOrigin();
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard", "/products-managment", "/categories-managment"] },
    sitemap: [origin + "/sitemap.xml", ...supportedLocales.map(lang => origin + "/sitemap-" + lang + ".xml")],
  };
}
