"use client";

import { useTranslation } from "react-i18next";
import { Languages } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { translateItem, translationQueue } from "@/app/(admin)/products-managment/translate";

export function TranslateCatalog() {
  const { t } = useTranslation();
  const [progress, setProgress] = useState("");
  async function run() {
    setProgress(t("Checking…"));
    try {
      const { jobs, error } = await translationQueue();
      if (error) return void toast.error(error);
      if (!jobs.length) return void toast.success(t("All translations are up to date."));
      if (!window.confirm(t("Generate translations and SEO for {{count}} catalog versions with Gemini? Usage charges may apply. Keep this tab open.", { count: jobs.length }))) return;
      for (const [index, job] of jobs.entries()) {
        setProgress(`${index + 1}/${jobs.length} · ${job.locale.toUpperCase()}`);
        const failure = await translateItem(job.id, job.product, job.locale);
        if (failure) return void toast.error(`${failure} Stopped at ${job.id} (${job.locale}).`);
      }
      toast.success(t("Catalog translated."));
    } catch {
      toast.error(t("Translation interrupted. Check server configuration and retry to resume."));
    } finally {
      setProgress("");
    }
  }
  return <Button variant="outline" className="rounded-full" onClick={run} disabled={!!progress}>
    <Languages /> <span aria-live="polite">{progress || t("Translate catalog")}</span>
  </Button>;
}
