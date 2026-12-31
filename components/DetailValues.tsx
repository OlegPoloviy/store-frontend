"use client";

import { useTranslation } from "react-i18next";
import type { ProductDetails } from "@/lib/api/productApi";

export function DetailValues({ item }: { item: ProductDetails }) {
  const { t } = useTranslation();
  const entries = [
    ...Object.entries(item.fields),
    ...Object.entries(item.seo).flatMap(([locale, values]) =>
      Object.entries(values).map(([key, value]) => [key + " · " + locale, value] as const)),
  ];
  return (
    <dl className="space-y-2 py-3 text-sm [overflow-wrap:anywhere]">
      {entries.map(([key, value]) => (
        <div key={key} className="grid gap-1 sm:grid-cols-[10rem_1fr]">
          <dt className="text-muted-foreground">{t(key.replace(/([A-Z])/g, " $1").replace(/^./, v => v.toUpperCase()))}</dt>
          <dd>{Array.isArray(value)
            ? <ul className="list-disc space-y-1 pl-4">{value.map((line, i) => <li key={i}>{line}</li>)}</ul>
            : typeof value === "boolean" ? t(value ? "Yes" : "No") : value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SavedDetails({ product }: { product: import("@/types/product.type").Product }) {
  const { t } = useTranslation();
  const fields: ProductDetails["fields"] = {};
  for (const key of [
    "secondaryMaterials", "finish", "woodTreatment", "originOfMaterial", "craftsmanshipDetails",
    "features", "style", "texture", "pattern", "designInspiration", "weight", "weightUnit",
    "seatingCapacity", "storageCapacity", "careInstructions", "assemblyRequired", "handmade",
    "warranty", "designer", "story",
  ] as const) {
    const value = product[key];
    if (value != null && value !== "" && (!Array.isArray(value) || value.length)) fields[key] = value;
  }
  const seo: ProductDetails["seo"] = {};
  for (const [locale, copy] of Object.entries(product.translations ?? {})) {
    for (const key of ["metaTitle", "metaDescription", "metaKeywords", "shortDescription"] as const) {
      const value = copy?.[key];
      if (value) (seo[locale] ??= {})[key] = value;
    }
  }
  if (!Object.keys(fields).length && !Object.keys(seo).length) return null;
  return (
    <details className="border-t pt-4">
      <summary className="cursor-pointer font-medium">{t("Product Details")}</summary>
      <DetailValues item={{ title: product.title, fields, seo }} />
    </details>
  );
}
