"use server";

import { createClient } from "@/lib/supabase.server";
import { isAdminByToken } from "@/lib/util/isAdmin";
import { httpClientServer } from "@/lib/api/httpClient.server";
import { productsApiServer } from "@/lib/api/productApi.server";
import { isLocale, supportedLocales, type Locale } from "@/lib/i18n/config";
import { source, translations } from "@/lib/i18n/catalog";
import { translateFields } from "@/lib/i18n/deepl";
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
  if (!process.env.DEEPL_AUTH_KEY || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { error: "Configure DeepL and Supabase on the server.", jobs: [] };
  }
  const items = [...await categories(), ...(await httpClientServer.get<Product[]>("/products")).data];
  const { translated } = await translations(items, undefined, true);
  const jobs = items.flatMap(item => supportedLocales
    .filter(locale => !translated(item, locale))
    .map(locale => ({ id: item.id, product: "title" in item, locale })));
  return { jobs, error: null };
}

export async function translateItem(id: string, product: boolean, locale: Locale) {
  const client = await requireEditor();
  if (!isLocale(locale) || locale === "en" || !/^[a-f\d-]{36}$/i.test(id)) throw new Error("Invalid request");
  const item = product ? await productsApiServer.getById(id) : (await categories()).find(c => c.id === id);
  if (!item) return;
  const row = source(item);
  const { data, error } = await client.from("catalog_translations").select("source_hash")
    .match({ kind: row.kind, item_id: id, locale }).maybeSingle();
  if (error) return "Check Supabase permissions and migration.";
  if (data?.source_hash === row.source_hash) return;
  try {
    const fields = await translateFields(row.fields, locale);
    const result = await client.from("catalog_translations").upsert({ ...row, fields, locale });
    if (result.error) return "Could not save translation. Check Supabase permissions.";
  } catch (error) {
    return error instanceof Error ? error.message : "DeepL request failed.";
  }
}
