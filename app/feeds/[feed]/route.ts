import type { Product } from "@/types/product.type";
import { serviceKey, translations, withCategories } from "@/lib/i18n/catalog";
import { isLocale } from "@/lib/i18n/config";
import { siteOrigin } from "@/lib/i18n/seo";
import { merchantFeed } from "@/lib/merchant";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ feed: string }> }) {
  const locale = /^google-shopping-([a-z]{2})\.xml$/.exec((await params).feed)?.[1];
  if (!isLocale(locale)) return new Response(null, { status: 404 });
  try {
    if (locale !== "en" && !serviceKey()) throw new Error("Missing catalog credentials");
    const api = process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_DEPLOY_URL || "http://localhost:3001";
    const response = await fetch(api.replace(/\/+$/, "") + "/products", {
      cache: "no-store", signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error("Catalog HTTP " + response.status);
    const products: Product[] = await response.json();
    if (!Array.isArray(products) || !products.length) throw new Error("Missing catalog");
    const catalog = await translations(withCategories(products), locale, true);
    const { xml, count } = merchantFeed(products, catalog, locale, await siteOrigin());
    if (!count) throw new Error("No eligible products");
    return new Response(xml, { headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Content-Language": locale,
      "Cache-Control": "public, max-age=0, s-maxage=900",
      "X-Product-Count": String(count),
    } });
  } catch (error) {
    // Never replace a working Merchant Center source with an empty import on an outage.
    console.error("Merchant feed unavailable", locale, error instanceof Error ? error.message : "Catalog error");
    return new Response("Feed unavailable", { status: 503, headers: { "Cache-Control": "no-store", "Retry-After": "900" } });
  }
}
