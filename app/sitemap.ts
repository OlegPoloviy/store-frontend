import type { MetadataRoute } from "next";
import { httpClientServer } from "@/lib/api/httpClient.server";
import { translations } from "@/lib/i18n/catalog";
import { itemPaths, siteOrigin, staticPaths } from "@/lib/i18n/seo";
import type { Category } from "@/types/category.type";
import type { Product } from "@/types/product.type";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [origin, products, categories] = await Promise.all([
    siteOrigin(), httpClientServer.get<Product[]>("/products"), httpClientServer.get<Category[]>("/categories"),
  ]);
  const items = [...categories.data, ...products.data];
  const catalog = await translations(items, undefined, true);
  const groups = [
    ...["/", "/about", "/contact", "/privacy", "/terms", "/returns", "/shipping-payment", "/products", "/categories"].map(staticPaths),
    ...items.map(item => itemPaths(item, catalog)),
  ];
  return groups.flatMap(group => Object.values(group).map(path => ({ url: origin + path })));
}
