"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import Link from "@/components/StoreLink";
import { Button } from "@/components/ui/button";

const key = "km-consent-v2";
const ga = process.env.NEXT_PUBLIC_GA4_ID;
const ads = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
const denied = { analytics: false, advertising: false };
type Choice = typeof denied;

function readChoice(): Choice | null {
  const value = document.cookie.split("; ").find(item => item.startsWith(key + "="))?.split("=")[1];
  if (!value || !/^[01]{2}$/.test(value)) return null;
  return { analytics: value[0] === "1", advertising: value[1] === "1" };
}

function signals(choice: Choice) {
  const ad = choice.advertising ? "granted" : "denied";
  return {
    analytics_storage: choice.analytics ? "granted" : "denied",
    ad_storage: ad,
    ad_user_data: ad,
    ad_personalization: ad,
  };
}

let initialized = false;
const configured = new Set<string>();

function applyChoice(choice: Choice | null) {
  const google = window as Window & { dataLayer?: unknown[] };
  const queue = google.dataLayer ??= [];
  // gtag.js expects the arguments object in the data layer.
  function gtag(...commands: unknown[]) {
    // eslint-disable-next-line prefer-rest-params
    if (commands.length) queue.push(arguments);
  }
  if (!initialized) {
    gtag("consent", "default", signals(denied));
    initialized = true;
  }
  choice ??= denied;
  gtag("consent", "update", signals(choice));
  if ((ga && configured.has(ga) && !choice.analytics) ||
      (ads && configured.has(ads) && !choice.advertising)) {
    // Unload previously authorized destinations on withdrawal.
    window.location.reload();
    return;
  }
  for (const id of [choice.analytics && ga, choice.advertising && ads]) {
    if (!id || configured.has(id)) continue;
    if (!configured.size) {
      gtag("js", new Date());
      const script = document.createElement("script");
      script.async = true;
      script.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
      document.head.appendChild(script);
    }
    gtag("config", id);
    configured.add(id);
  }
}

export function CookieSettings() {
  const { t } = useTranslation();
  return (
    <button type="button" className="cursor-pointer text-left underline underline-offset-4"
      onClick={() => window.dispatchEvent(new Event("cookies:open"))}>
      {t("Cookie settings")}
    </button>
  );
}

export function CookieConsent() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState(denied);
  const previous = useRef<Choice | null | undefined>(undefined);

  useEffect(() => {
    function restore() {
      const saved = readChoice();
      if (previous.current !== undefined && previous.current?.analytics === saved?.analytics &&
          previous.current?.advertising === saved?.advertising) return;
      previous.current = saved;
      applyChoice(saved);
      setChoice(saved ?? denied);
      setOpen(!saved);
    }
    function show() {
      setChoice(readChoice() ?? denied);
      setOpen(true);
    }
    restore();
    window.addEventListener("cookies:open", show);
    window.addEventListener("focus", restore);
    return () => {
      window.removeEventListener("cookies:open", show);
      window.removeEventListener("focus", restore);
    };
  }, []);

  function save(next: Choice) {
    const value = Number(next.analytics).toString() + Number(next.advertising);
    document.cookie = `${key}=${value}; Path=/; Max-Age=15552000; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`;
    previous.current = next;
    setOpen(false);
    applyChoice(next);
  }

  if (!open) return null;
  return (
    <aside aria-labelledby="cookie-heading"
      className="fixed inset-x-3 bottom-22 z-[60] max-h-[70dvh] max-w-md space-y-4 overflow-y-auto rounded-2xl border bg-background p-5 text-sm text-foreground shadow-xl sm:bottom-6 sm:left-6">
      <h2 id="cookie-heading" className="text-xl font-semibold">{t("Cookie preferences")}</h2>
      <p className="leading-6">{t("Essential cookies keep the store working. With your permission, we use Google Analytics to measure traffic and Google Ads to measure and personalize advertising. You can change your choice anytime.")} <Link href="/privacy" className="underline">{t("Privacy Policy")}</Link></p>
      <div className="flex flex-wrap gap-5">
        {(["analytics", "advertising"] as const).map(category => (
          <label key={category} className="flex items-center gap-2">
            <input type="checkbox" className="size-4" checked={choice[category]}
              onChange={event => setChoice({ ...choice, [category]: event.target.checked })} />
            {category === "analytics" ? t("Analytics") : t("Advertising")}
          </label>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 [&_button]:h-auto [&_button]:min-h-10 [&_button]:whitespace-normal [&_button]:px-2 [&_button]:wrap-anywhere">
        <Button onClick={() => save(denied)}>{t("Reject all")}</Button>
        <Button onClick={() => save({ analytics: true, advertising: true })}>{t("Accept all")}</Button>
        <Button variant="outline" className="col-span-2" onClick={() => save(choice)}>{t("Save selection")}</Button>
      </div>
    </aside>
  );
}
