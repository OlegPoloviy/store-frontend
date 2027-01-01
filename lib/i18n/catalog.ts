import "server-only";

import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import type { Product } from "@/types/product.type";
import type { Category } from "@/types/category.type";
import { marketPrice, type CatalogSeo, type Locale } from "./config";

export type Item = Product | Category | Product["category"];
type Fields = Record<string, string | string[]>;
export type Row = {
  kind: "product" | "category";
  item_id: string;
  locale: Locale;
  source_hash: string;
  fields: Fields;
};

export function serviceKey() {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key || key === process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    key.startsWith("replace-me") || key.startsWith("sb_publishable_")) return;
  return key;
}

export function catalogSeo(values: Fields): CatalogSeo | undefined {
  const { metaTitle, metaDescription, h1, seoSlug } = values;
  if (typeof metaTitle === "string" && metaTitle && typeof metaDescription === "string" && metaDescription
    && typeof h1 === "string" && h1 && typeof seoSlug === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(seoSlug)) {
    return { metaTitle, metaDescription, h1, slug: seoSlug };
  }
}

const productFields = [
  "title", "description", "material", "primaryMaterial", "secondaryMaterials",
  "careInstructions", "color", "craftsmanshipDetails", "designInspiration",
  "features", "finish", "originOfMaterial", "pattern", "storageCapacity",
  "story", "style", "texture", "warranty", "woodTreatment",
] as const;

export function source(item: Item) {
  const fields: Fields = {};
  const product = "title" in item;
  if (product) {
    for (const key of productFields) {
      const value = item[key];
      if (Array.isArray(value)) fields[key] = value;
      else if (value?.trim()) fields[key] = value;
    }
    for (const image of item.images ?? []) {
      if (image.altText?.trim()) fields["alt:" + image.id] = image.altText;
    }
  } else {
    fields.name = item.name;
    if ("subtitle" in item && item.subtitle) fields.subtitle = item.subtitle;
  }
  return {
    kind: product ? "product" as const : "category" as const,
    item_id: item.id,
    source_hash: createHash("sha256").update(JSON.stringify(fields)).digest("hex"),
    fields,
  };
}

export class CatalogReadError extends Error {
  readonly code: string;

  constructor(code: string) {
    super("Cannot load catalog translations: " + code);
    this.code = code;
  }
}

// Read through a server-only client. Never publish translations of deleted or
// unpublished items independently of the store API.
export async function translations(items: Item[], locale?: Locale, strict = false) {
  const index = new Map<string, Fields>();
  const key = serviceKey();
  if (key && locale !== "en") {
    const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const ids = [...new Set(items.map(item => item.id))];
    for (let start = 0; start < ids.length; start += 80) {
      const query = db.from("catalog_translations").select("*").in("item_id", ids.slice(start, start + 80));
      const { data, error } = await (locale ? query.eq("locale", locale) : query);
      if (error) {
        if (strict) throw new CatalogReadError(error.code);
        console.error("Cannot load catalog translations", error.code);
        continue;
      }
      for (const row of data as Row[]) {
        index.set([row.kind, row.item_id, row.locale, row.source_hash].join(":"), row.fields);
      }
    }
  }

  function translated<T extends Item>(item: T, lang: Locale): T | undefined {
    if (lang === "en") return item;
    const { kind, item_id, source_hash, fields } = source(item);
    const values = index.get([kind, item_id, lang, source_hash].join(":"));
    if (!values) return;
    const result = { ...item, seo: catalogSeo(values) };
    for (const field of Object.keys(fields)) {
      if (!field.startsWith("alt:")) Object.assign(result, { [field]: values[field] });
    }
    if ("title" in result && result.images) {
      result.images = result.images.map(image => ({
        ...image, altText: String(values["alt:" + image.id] || result.title),
      }));
    }
    return result;
  }

  function product(item: Product, lang: Locale) {
    const category = item.category && translated(item.category, lang);
    // A saved cart can outlive a translation. Keep the SKU and price without
    // switching the shopper to English or dropping the line from their order.
    const localized = translated(item, lang) ?? {
      ...item, title: item.sku || item.brand || "Karpat Master", description: "",
      color: null, material: null, primaryMaterial: null, secondaryMaterials: [],
    };
    return {
      ...marketPrice(localized, lang),
      // Omit the offensive placeholder from imported designer credits.
      designer: localized.designer?.trim().toLowerCase() === "nigga" ? null : localized.designer,
      category: category ?? { ...item.category, name: "" },
    };
  }
  function products(items: Product[], lang: Locale) {
    return items.filter(item => translated(item, lang)).map(item => product(item, lang));
  }

  return { translated, product, products };
}

export function withCategories(products: Product[]) {
  return [...products, ...products.map(item => item.category).filter(Boolean)];
}
