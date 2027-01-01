export const supportedLocales = ["en", "de", "fr", "pl", "it"] as const;
export type Locale = (typeof supportedLocales)[number];
export const defaultLocale: Locale = "en";
export const localeCookie = "site-locale";

export function isLocale(value: unknown): value is Locale {
  return supportedLocales.some((locale) => locale === value);
}

export function storefrontPath(path: string) {
  return /^\/(?:$|(?:products|categories|about|contact|privacy|terms|returns|shipping-payment|cart|login|register|user)(?:\/|$))/.test(path);
}

export function withoutLocale(path: string) {
  return path.replace(/^\/(de|fr|pl|it)(?=\/|$)/, "") || "/";
}

export function localizePath(path: string, locale: string) {
  const [base] = path.split(/[?#]/);
  if (!isLocale(locale) || locale === "en" || !storefrontPath(base)) return path;
  return "/" + locale + (base === "/" ? path.slice(1) : path);
}

export function slug(value: string) {
  return value.toLowerCase().replaceAll("ł", "l").replaceAll("ß", "ss")
    .replaceAll("œ", "oe").normalize("NFKD").replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-").slice(0, 90).replace(/^-|-$/g, "");
}

export type CatalogSeo = {
  h1: string;
  metaTitle: string;
  metaDescription: string;
  slug: string;
};

export function catalogPath(item: { id: string; seo?: CatalogSeo } & ({ title: string } | { name: string })) {
  const product = "title" in item;
  const label = item.seo?.slug || slug(product ? item.title : item.name);
  return `/${product ? "products" : "categories"}/${item.id}${label ? "--" + label : ""}`;
}
