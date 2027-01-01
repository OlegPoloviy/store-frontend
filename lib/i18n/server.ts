import "server-only";
import { cache } from "react";
import { cookies, headers } from "next/headers";
import { createInstance } from "i18next";
import { defaultLocale, isLocale, localeCookie } from "./config";
import { resources } from "./messages";

const legalMessages = {
  en: async () => ({}),
  de: async () => (await import("./legal/de.json")).default,
  fr: async () => (await import("./legal/fr.json")).default,
  it: async () => (await import("./legal/it.json")).default,
  pl: async () => (await import("./legal/pl.json")).default,
};

export const getServerTranslation = cache(async () => {
  const cookieStore = await cookies();
  const candidate = (await headers()).get("x-store-locale") ?? cookieStore.get(localeCookie)?.value;
  const locale = isLocale(candidate) ? candidate : defaultLocale;
  const instance = createInstance();
  await instance.init({
    lng: locale,
    fallbackLng: defaultLocale,
    resources: { [locale]: { translation: { ...resources[locale].translation, ...await legalMessages[locale]() } } },
    initAsync: false,
    keySeparator: false,
    nsSeparator: false,
    interpolation: { escapeValue: false },
  });
  return { t: instance.getFixedT(locale), locale };
});
