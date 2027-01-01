"use server";

import { productsApiServer } from "@/lib/api/productApi.server";
import { translations, withCategories } from "@/lib/i18n/catalog";
import { getServerTranslation } from "@/lib/i18n/server";

// Favorites and collections come from the client API in the source language.
// Only return localized card fields for items in the public catalog.
export async function savedCardCopy(ids: string[]) {
  const { locale } = await getServerTranslation();
  if (!Array.isArray(ids) || !ids.length) return [];
  const selected = new Set(ids);
  const items = (await productsApiServer.getAll()).filter(item => selected.has(item.id));
  const catalog = await translations(withCategories(items), locale);
  return catalog.products(items, locale).map(item => {
    const { id, title, description, category, seo, currency, price } = item;
    return { id, title, description, category, seo, currency, price };
  });
}
