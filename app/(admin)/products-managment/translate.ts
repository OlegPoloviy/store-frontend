"use server";

import { createClient } from "@/lib/supabase.server";
import { isAdminByToken } from "@/lib/util/isAdmin";
import { httpClientServer } from "@/lib/api/httpClient.server";
import { productsApiServer } from "@/lib/api/productApi.server";
import { isLocale, supportedLocales, type Locale } from "@/lib/i18n/config";
import { CatalogReadError, catalogSeo, serviceKey, source, translations } from "@/lib/i18n/catalog";
import { generateCatalogVersion } from "@/lib/i18n/gemini";
import type { Product } from "@/types/product.type";
import type { Category } from "@/types/category.type";

async function requireEditor() {
  const client = await createClient();
  const { data: { session } } = await client.auth.getSession();
  if (!session || !isAdminByToken(session.access_token)) throw new Error("Admin only");
  const { data: { user } } = await client.auth.getUser(session.access_token);
  if (!user) throw new Error("Invalid session");
  return client;
}

async function categories() {
  return (await httpClientServer.get<Category[]>("/categories")).data;
}

export async function translationQueue() {
  await requireEditor();
  if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.startsWith("replace-me") || !serviceKey()) {
    return { error: "Set GEMINI_API_KEY and SUPABASE_SERVICE_ROLE_KEY on the server.", jobs: [] };
  }
  const items = [...await categories(), ...(await httpClientServer.get<Product[]>("/products")).data];
  const catalog = await translations(items, undefined, true).catch(error => {
    if (!(error instanceof CatalogReadError)) throw error;
    return { error: error.code === "42501"
      ? "Supabase denied access (42501). Check the service role key, public schema USAGE and catalog_translations grants."
      : "Cannot read catalog translations. Check Supabase and the migrations (" + error.code + ")." };
  });
  if ("error" in catalog) return { error: catalog.error, jobs: [] };
  const { translated } = catalog;
  const jobs = items.flatMap(item => supportedLocales
    .filter(locale => locale !== "en" && !translated(item, locale)?.seo)
    .map(locale => ({ id: item.id, product: "title" in item, locale })));
  return { jobs, error: null };
}

export async function translateItem(id: string, product: boolean, locale: Locale) {
  const client = await requireEditor();
  if (!isLocale(locale) || locale === "en" || !/^[a-f\d-]{36}$/i.test(id)) throw new Error("Invalid request");
  const item = product ? await productsApiServer.getById(id) : (await categories()).find(c => c.id === id);
  if (!item) return;
  const row = source(item);
  const { data, error } = await client.from("catalog_translations").select("source_hash, fields")
    .match({ kind: row.kind, item_id: id, locale }).maybeSingle();
  if (error) return "Check Supabase permissions and migration.";
  if (data?.source_hash === row.source_hash && catalogSeo(data.fields)) return;
  try {
    const fields = await generateCatalogVersion(row, locale);
    const result = await client.from("catalog_translations").upsert({ ...row, fields, locale });
    if (result.error) return "Could not save translation. Check Supabase permissions.";
  } catch (error) {
    return error instanceof Error ? error.message : "Gemini request failed.";
  }
}
