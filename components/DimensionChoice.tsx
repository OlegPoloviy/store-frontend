"use client";

import { useId } from "react";
import { useTranslation } from "react-i18next";
import type { ProductDetails } from "@/lib/api/productApi";

export function DimensionChoice({ item, value, onChange, disabled }: {
  item: ProductDetails;
  value?: string;
  onChange: (key: string) => void;
  disabled?: boolean;
}) {
  const { t } = useTranslation();
  const name = useId();
  if (!item.sizeOptions?.length) return null;
  return (
    <fieldset disabled={disabled} className="my-3 min-w-0 space-y-2 rounded-xl border border-amber-500/60 bg-amber-50 p-3 text-sm text-stone-950 dark:bg-amber-950 dark:text-amber-50">
      <legend className="rounded-lg bg-amber-100 px-2 py-1 font-semibold text-amber-950">
        {t("Conflicting dimensions")} · {item.sku}
      </legend>
      <p className="break-words font-medium">{item.title}</p>
      <p className="text-xs">{t("Choose width × depth × height in cm. Existing measurements are protected. This does not edit titles or descriptions.")}</p>
      {item.sizeOptions.map(({ key, values, sources }) => (
        <label key={key} className="flex cursor-pointer items-start gap-2 rounded-lg border border-amber-500/40 p-2 has-[:checked]:border-amber-600">
          <input className="mt-1" type="radio" name={name} value={key} checked={value === key} onChange={() => onChange(key)} />
          <span className="min-w-0">
            <strong className="tabular-nums">{[values.width, values.depth, values.height].map(n => n ?? "—").join(" × ")} cm</strong>
            <span className="mt-1 block text-xs [overflow-wrap:anywhere]">{sources.map(s => ["Title", "Description", "Details"].includes(s) ? t(s) : s).join(" · ")}</span>
          </span>
        </label>
      ))}
      <label className="flex cursor-pointer items-center gap-2">
        <input type="radio" name={name} value="skip" checked={value === "skip"} onChange={() => onChange("skip")} />
        {t("Skip measurements")}
      </label>
    </fieldset>
  );
}
