"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DimensionChoice } from "@/components/DimensionChoice";
import { DetailValues } from "@/components/DetailValues";
import { fillProductDetails, type DetailRow, type DetailRequest } from "@/lib/api/productApi";
import type { Product } from "@/types/product.type";
import { suggestProductDetails } from "./translate";

type Row = DetailRow & Pick<DetailRequest, "suggestions">;
const changed = (row: Row) => row.sizeOptions?.length || Object.keys(row.fields).length || Object.keys(row.seo).length;
const batch = 25;

export function FillDetails({ products, refresh }: { products: Product[]; refresh: () => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [rows, setRows] = useState<Row[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [processed, setProcessed] = useState(0);
  const [choices, setChoices] = useState<Record<string, string>>({});
  const unresolved = rows.some(row => row.sizeOptions?.length && selected.includes(row.id) && !choices[row.id]);
  const available = rows.filter(changed).map(row => row.id);

  async function preview() {
    setRows([]);
    setChoices({});
    setSelected([]);
    setError("");
    setProcessed(0);
    setBusy(true);
    try {
      const data: Row[] = [];
      for (let i = 0; i < products.length; i += batch) {
        data.push(...await fillProductDetails(products.slice(i, i + batch).map(({ id }) => ({ id })), false));
        setProcessed(data.length);
      }
      setRows(data.sort((a, b) => Number(!!b.sizeOptions) - Number(!!a.sizeOptions)));
    } catch {
      setError(t("Could not load product details."));
    } finally { setBusy(false); }
  }

  async function suggest(row: Row) {
    setBusy(true);
    setProcessed(0);
    setError("");
    try {
      const suggestions = await suggestProductDetails(row.id);
      const [next] = await fillProductDetails([{ id: row.id, suggestions }], false);
      if (next.updatedAt !== row.updatedAt) throw new Error();
      const additions = Object.keys(next.fields).filter(key => !(key in row.fields));
      if (!additions.length) toast.info(t("No additional details found."));
      setRows(current => current.map(item => item.id === row.id ? { ...next, suggestions } : item));
      setSelected(ids => ids.filter(id => id !== row.id));
    } catch {
      setError(t("Gemini unavailable. Local results are still available."));
    } finally { setBusy(false); }
  }

  async function save() {
    const items = rows.filter(row => selected.includes(row.id));
    setBusy(true);
    setError("");
    setProcessed(0);
    let saved = 0;
    try {
      for (let i = 0; i < items.length; i += batch) {
        const group = items.slice(i, i + batch);
        await fillProductDetails(group.map(({ id, updatedAt, suggestions }) => ({ id, updatedAt, suggestions, sizeChoice: choices[id] })), true);
        saved += group.length;
        setProcessed(saved);
      }
      toast.success(t("Saved products") + " · " + saved);
      setOpen(false);
    } catch {
      setRows([]);
      setSelected([]);
      setError(t("Saved products") + " · " + saved + ". " + t("Refresh the preview before retrying."));
    } finally {
      refresh();
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={value => {
      if (busy) return;
      setOpen(value);
      if (value) void preview();
    }}>
      <DialogTrigger asChild>
        <Button variant="outline" className="rounded-full" disabled={!products.length}>{t("Fill missing details")}</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>{t("Fill missing details")}</DialogTitle>
          <DialogDescription>
            {t("Only empty fields in filtered products will be filled. Review before saving. Gemini sends one product title and description per click and may incur charges.")}
          </DialogDescription>
        </DialogHeader>
        <p className="text-xs text-muted-foreground">{t("Check sink measurements in width × depth × height order. Refresh catalog translations after changing text.")}</p>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        {busy && <p role="status">{t("Processing")} · {processed}</p>}
        {!busy && !rows.length && <Button onClick={preview}>{t("Retry")}</Button>}
        {!!rows.length && <>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" disabled={busy || !available.length} checked={!!available.length && selected.length === available.length}
              onChange={event => setSelected(event.target.checked ? available : [])} />
            {t("Select all")} · {available.length} / {rows.length}
          </label>
          <div className="max-h-[48dvh] divide-y overflow-y-auto">
            {rows.map(row => (
              <div key={row.id} className="flex items-start gap-3 py-3 text-sm">
                <input type="checkbox" className="mt-1" aria-label={row.title}
                  disabled={busy || !changed(row)} checked={selected.includes(row.id)}
                  onChange={event => setSelected(event.target.checked ? [...selected, row.id] : selected.filter(id => id !== row.id))} />
                <div className="min-w-0 flex-1">
                  <DimensionChoice item={row} disabled={busy} value={choices[row.id]}
                    onChange={key => {
                      setChoices(current => ({ ...current, [row.id]: key }));
                      if (key !== "skip") setSelected(ids => ids.includes(row.id) ? ids : [...ids, row.id]);
                    }} />
                  <details>
                  <summary className="cursor-pointer break-words">{row.sku} · {row.title} ({Object.keys(row.fields).length + Object.keys(row.seo).length})</summary>
                  {changed(row) ? <DetailValues item={row} /> : <p className="py-2">{t("No additional details found.")}</p>}
                  <Button size="sm" variant="outline" disabled={busy || !!row.suggestions} onClick={() => suggest(row)}>
                    {t("Check with Gemini")}
                  </Button>
                  </details>
                </div>
              </div>
            ))}
          </div>
          {unresolved && <p role="status" className="text-sm font-medium">{t("Choose a size or skip measurements for each selected conflict.")}</p>}
          <Button disabled={busy || !selected.length || unresolved} onClick={save}>{t("Save changes")} · {selected.length}</Button>
        </>}
      </DialogContent>
    </Dialog>
  );
}
