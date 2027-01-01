import "server-only";
import { unstable_cache } from "next/cache";
import axios from "axios";
import type { Product } from "@/types/product.type";
import { cache } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, permanentRedirect } from "next/navigation";

import { productsApiServer } from "@/lib/api/productApi.server";
import { httpClientServer } from "@/lib/api/httpClient.server";
import type { Category } from "@/types/category.type";
import { catalogPath, localizePath, supportedLocales, type Locale } from "./config";
import { translations, withCategories, type Item } from "./catalog";
import { getServerTranslation } from "./server";

export const siteOrigin = cache(async () => {
  if (process.env.SITE_URL) return new URL(process.env.SITE_URL).origin;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return new URL("https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL).origin;
  const request = await headers();
  const host = request.get("host") || "localhost:3000";
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) throw new Error("Set SITE_URL to the public storefront origin.");
  return new URL("http://" + host).origin;
});

type Paths = Partial<Record<Locale, string>>;

export function itemPaths(item: Item, catalog: Awaited<ReturnType<typeof translations>>) {
  const paths: Paths = {};
  for (const locale of supportedLocales) {
    const version = catalog.translated(item, locale);
    if (version) paths[locale] = localizePath(catalogPath(version), locale);
  }
  return paths;
}

export function staticPaths(path: string): Paths {
  return Object.fromEntries(supportedLocales.map(locale => [locale, localizePath(path, locale)]));
}

export async function seo(paths: Paths, locale: Locale, title: string, description: string): Promise<Metadata> {
  const origin = await siteOrigin();
  const languages = Object.fromEntries(Object.entries(paths).map(([lang, path]) => [lang, origin + path]));
  languages["x-default"] = languages.en;
  return {
    title, description: description.replace(/\s+/g, " ").trim().slice(0, 160),
    openGraph: { title, description, url: languages[locale] ?? languages.en, locale },
    alternates: { canonical: languages[locale] ?? languages.en, languages },
    ...(!paths[locale] && { robots: { index: false, follow: true } }),
  };
}

export async function staticSeo(path: string, title: string, description: string) {
  const { t, locale } = await getServerTranslation();
  return seo(staticPaths(path), locale, t(title), t(description));
}

function canonicalize(segment: string, item: Item, locale: Locale) {
  const path = catalogPath(item);
  if (path.split("/").at(-1) !== segment) permanentRedirect(localizePath(path, locale));
}

// Cache only public paths and IDs. Prices, stock and favorites are read per request.
async function publicProductPaths() {
  const { data } = await axios.get<Product[]>("/products", { baseURL: httpClientServer.defaults.baseURL });
  const catalog = await translations(data, undefined, true);
  return data.map(item => ({ id: item.id, paths: itemPaths(item, catalog) }));
}

const pathIndex = unstable_cache(publicProductPaths, ["store-product-paths"], { revalidate: 120 });

export const productPage = cache(async (segment: string) => {
  const { locale } = await getServerTranslation();
  const path = localizePath("/products/" + segment, locale);
  const legacy = /^([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:--|$)/i.exec(segment);
  const lookup = (entries: Awaited<ReturnType<typeof publicProductPaths>>) =>
    entries.find(entry => entry.paths[locale] === path)?.id;
  const id = legacy?.[1] ?? lookup(await pathIndex()) ?? lookup(await publicProductPaths());
  if (!id) notFound();
  const item = await productsApiServer.getById(id).catch(error => {
    if (axios.isAxiosError(error) && error.response?.status === 404) notFound();
    throw error;
  });
  const catalog = await translations(withCategories([item]), undefined, true);
  if (!catalog.translated(item, locale)) notFound();
  const product = catalog.product(item, locale);
  canonicalize(segment, product, locale);
  return { product, paths: itemPaths(item, catalog) };
});

export const categoryPage = cache(async (segment: string) => {
  const { locale } = await getServerTranslation();
  const { data } = await httpClientServer.get<Category[]>("/categories");
  // Next may leave reserved characters encoded in legacy name-based URLs.
  let legacyName = segment;
  try {
    legacyName = decodeURIComponent(segment);
  } catch {
    // A literal percent sign is valid in a category name.
  }
  const catalog = await translations(data, undefined, true);
  const item = data.find(category => category.id === segment.split("--")[0])
    ?? data.find(category => category.name === segment)
    ?? data.find(category => category.name === legacyName)
    ?? data.find(category => catalogPath(catalog.translated(category, locale) ?? category) === "/categories/" + segment);
  if (!item) notFound();
  const category = catalog.translated(item, locale);
  if (!category) notFound();
  canonicalize(segment, category, locale);
  return { category, name: item.name, paths: itemPaths(item, catalog) };
});
