"use client";

import { useTranslation } from "react-i18next";
import { Languages } from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import {
  beginTranslations, previewTranslations, resumeTranslations, translationProgress,
} from "@/app/(admin)/products-managment/translate";
import type { Product } from "@/types/product.type";

type Progress = Awaited<ReturnType<typeof translationProgress>>;

const ProgressContext = createContext<{ progress: Progress; refresh: () => void } | null>(null);

export function CatalogProgress({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const active = useRef(false);
  const [version, setVersion] = useState(0);
  const [progress, setProgress] = useState<Progress>(null);
  const running = progress?.status === "running";
  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setTimeout>;
    async function poll() {
      try {
        const latest = await translationProgress();
        if (stopped) return;
        if (active.current && latest?.status === "done") {
          if (latest.failures.length) toast.warning(t("Validation failed") + " · " + latest.failures.length);
          else toast.success(t("Translation complete"));
        }
        if (active.current && latest?.status === "paused") toast.error(latest.error);
        active.current = latest?.status === "running";
        setProgress(latest);
        if (latest?.status === "running") timer = setTimeout(poll, 7000);
      } catch {
        if (!stopped) timer = setTimeout(poll, 15000);
      }
    }
    void poll();
    return () => { stopped = true; clearTimeout(timer); };
  }, [version, t]);

  return <ProgressContext.Provider value={{ progress, refresh: () => setVersion(v => v + 1) }}>
    {running && <aside role="status" className="sticky top-20 z-30 grid gap-1 border-b bg-background px-4 py-2 text-sm shadow-sm sm:grid-cols-[auto_1fr_auto_auto] sm:items-center sm:gap-4 sm:px-6">
      <div className="flex items-center gap-2 font-medium"><Languages size={17} />{t("Translating…")}
        <span className="ml-auto tabular-nums">{progress.completed}/{progress.total}</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div className="h-full bg-primary transition-all" style={{ width: (100 * progress.completed / progress.total) + "%" }} />
      </div>
      <p className="text-xs text-muted-foreground">{t("Saved translations")} · {progress.saved}</p>
      <RetryInfo progress={progress} />
    </aside>}
    {children}
  </ProgressContext.Provider>;
}

function RetryInfo({ progress }: { progress: NonNullable<Progress> }) {
  const { t } = useTranslation();
  if (progress.status !== "running" || !progress.retries) return null;
  return <p className="text-xs text-amber-700">{progress.error ?? "Gemini"} · {t("Retry at")} {new Date(progress.nextAt).toLocaleTimeString()}</p>;
}

export function TranslateCatalog({ products }: { products: Product[] }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const openRef = useRef(false);
  const [open, setOpen] = useState(false);
  const [productId, setProductId] = useState("");
  const { progress, refresh } = useContext(ProgressContext)!;
  const running = progress?.status === "running";
  const paused = progress?.status === "paused";
  const [confirmation, setConfirmation] = useState<number | null>(null);

  async function run() {
    setBusy(true);
    try {
      if (paused) return await resumeTranslations();
      const id = productId || undefined;
      if (confirmation !== null) {
        setConfirmation(null);
        const failure = await beginTranslations(id);
        if (failure) toast.error(failure);
        else setOpen(false);
        return;
      }
      const { count, error } = await previewTranslations(id);
      if (error) return void toast.error(error);
      if (!count) return void toast.success(t("All translations are up to date."));
      if (openRef.current) setConfirmation(count);
    } catch {
      toast.error(t("Translation interrupted. Check server configuration and retry to resume."));
    } finally {
      refresh();
      setBusy(false);
    }
  }

  return <Dialog open={open} onOpenChange={value => {
    openRef.current = value;
    setOpen(value);
    setConfirmation(null);
    if (value) refresh();
  }}>
    <DialogTrigger asChild>
      <Button variant="outline" className="rounded-full">
        <Languages />{t("Translate catalog")}{running && ` · ${progress.completed}/${progress.total}`}
      </Button>
    </DialogTrigger>
    <DialogContent>
      <DialogTitle>{t("Translate catalog")}</DialogTitle>
      <DialogDescription>{t("Gemini generates missing translations and SEO in the background. You can close this tab.")}</DialogDescription>
      <p className="text-sm font-medium">Deutsch · Français · Polski · Italiano</p>
      {!running && !paused && confirmation === null && <select aria-label={t("Products")} className="w-full min-w-0 rounded-lg border bg-background p-2 text-sm"
        value={productId} disabled={busy} onChange={event => setProductId(event.target.value)}>
        <option value="">{t("All products and categories")}</option>
        {products.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>}
      {progress && confirmation === null && <div className="space-y-2 break-words text-sm" aria-live="polite">
        {progress.status === "done" && !progress.failures.length && <p>{t("Translation complete")}</p>}
        {progress.status === "paused" && <p>{t("Translation paused. Run again to retry unfinished items.")}</p>}
        <progress className="w-full" value={progress.completed} max={progress.total} />
        <p>{progress.completed}/{progress.total} · {t("Saved translations")} {progress.saved}</p>
        <RetryInfo progress={progress} />
        {paused && progress.error && <p className="text-red-600">{progress.error}</p>}
        {progress.failures.length > 0 && <details><summary>{t("Validation failed")} ({progress.failures.length})</summary>
          <ul className="max-h-36 overflow-auto">{progress.failures.map(failure => <li key={failure}>{failure}</li>)}</ul>
        </details>}
      </div>}
      {running ? <Button variant="outline" onClick={() => setOpen(false)}>{t("Close")}</Button> : <>
        {confirmation !== null && <p role="alert" className="rounded-xl bg-muted p-4 text-sm">
          {t("Translate {{count}} items with Gemini, including SEO? Usage charges may apply.", { count: confirmation })}
        </p>}
        <div className="flex flex-wrap justify-end gap-2">
          {confirmation !== null && <Button variant="outline" onClick={() => setConfirmation(null)}>{t("Cancel")}</Button>}
          <Button onClick={run} disabled={busy}>
            {busy ? t("Checking…") : paused ? t("Resume") : t("Translate catalog")}
          </Button>
        </div>
      </>}
    </DialogContent>
  </Dialog>;
}
