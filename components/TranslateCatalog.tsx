"use client";

import { useTranslation } from "react-i18next";
import { Languages } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import {
  beginTranslations, previewTranslations, resumeTranslations, translationProgress,
} from "@/app/(admin)/products-managment/translate";
import type { Product } from "@/types/product.type";

type Progress = Awaited<ReturnType<typeof translationProgress>>;

export function TranslateCatalog({ products }: { products: Product[] }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState(false);
  const [productId, setProductId] = useState("");
  const [progress, setProgress] = useState<Progress>(null);
  const running = progress?.status === "running";
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const latest = await translationProgress();
        if (!stopped) setProgress(latest);
        if (!stopped && latest?.status === "running") timer = setTimeout(poll, 7000);
      } catch {
        if (!stopped && open) timer = setTimeout(poll, 15000);
      }
    }
    if (!busy) void poll();
    return () => { stopped = true; clearTimeout(timer); };
  }, [busy, open]);

  async function run() {
    setBusy(true);
    try {
      if (running) return await resumeTranslations();
      const id = productId || undefined;
      const { count, error } = await previewTranslations(id);
      if (error) return void toast.error(error);
      if (!count) return void toast.success(t("All translations are up to date."));
      if (!window.confirm(t("Translate {{count}} items with Gemini, including SEO? Usage charges may apply.", { count }))) return;
      const failure = await beginTranslations(id);
      if (failure) toast.error(failure);
    } catch {
      toast.error(t("Translation interrupted. Check server configuration and retry to resume."));
    } finally {
      setBusy(false);
    }
  }

  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogTrigger asChild>
      <Button variant="outline" className="rounded-full">
        <Languages />{t("Translate catalog")}{running && ` · ${progress.completed}/${progress.total}`}
      </Button>
    </DialogTrigger>
    <DialogContent>
      <DialogTitle>{t("Translate catalog")}</DialogTitle>
      <DialogDescription>{t("Gemini generates missing translations and SEO in the background. You can close this tab.")}</DialogDescription>
      <p className="text-sm font-medium">Deutsch · Français · Polski · Italiano</p>
      {!running && <select aria-label={t("Products")} className="w-full min-w-0 rounded-lg border bg-background p-2 text-sm"
        value={productId} disabled={busy} onChange={event => setProductId(event.target.value)}>
        <option value="">{t("All products and categories")}</option>
        {products.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>}
      {progress && <div className="space-y-2 break-words text-sm" aria-live="polite">
        {progress.status === "done" && !progress.failures.length && <p>{t("Translation complete")}</p>}
        {progress.status === "paused" && <p>{t("Translation paused. Run again to retry unfinished items.")}</p>}
        <progress className="w-full" value={progress.completed} max={progress.total} />
        <p>{progress.completed}/{progress.total} · {t("Saved translations")} {progress.saved}</p>
        {running && progress.retries > 0 && <p>Gemini 429 · {t("Retry at")} {new Date(progress.nextAt).toLocaleTimeString()}</p>}
        {progress.error && <p className="text-red-600">{progress.error}</p>}
        {progress.failures.length > 0 && <details><summary>{t("Validation failed")} ({progress.failures.length})</summary>
          <ul className="max-h-36 overflow-auto">{progress.failures.map(failure => <li key={failure}>{failure}</li>)}</ul>
        </details>}
      </div>}
      <Button onClick={run} disabled={busy || (running && !progress.stalled)}>
        {busy ? t("Checking…") : running ? (progress.stalled ? t("Resume") : t("Translating…")) : t("Translate catalog")}
      </Button>
    </DialogContent>
  </Dialog>;
}
