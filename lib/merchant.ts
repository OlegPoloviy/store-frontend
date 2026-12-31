import type { Product } from "@/types/product.type";
import { catalogPath, localizePath, type Locale } from "./i18n/config";
import type { translations } from "./i18n/catalog";
import { productDescriptionText } from "./util/productDescription";

const channelNames = {
  en: "Furniture and washbasins", de: "Möbel und Waschbecken", fr: "Meubles et vasques",
  pl: "Meble i umywalki", it: "Mobili e lavabi",
};

const statuses = {
  IN_STOCK: "InStock", OUT_OF_STOCK: "OutOfStock", PREORDER: "PreOrder", BACKORDER: "BackOrder",
};

function clean(value: string, limit: number) {
  return Array.from(value.replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
    .replace(/\s+/g, " ").trim()).slice(0, limit).join("").trim();
}

function escapeXml(value: string) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function tag(name: string, value: string) {
  return `<g:${name}>${escapeXml(value)}</g:${name}>`;
}

function copy(name: string, value: string, locale: Locale) {
  if (locale === "en") return tag(name, value);
  return `<g:structured_${name}>${tag("digital_source_type", "trained_algorithmic_media")}${tag("content", value)}</g:structured_${name}>`;
}

function images(product: Product) {
  const urls = new Set<string>();
  for (const image of [...(product.images ?? [])].sort((a, b) => Number(!!b.isMain) - Number(!!a.isMain))) {
    if (!URL.canParse(image.url)) continue;
    const url = new URL(image.url);
    if (!["https:", "http:"].includes(url.protocol) || url.username || url.password || url.href.length > 2000) continue;
    urls.add(url.href);
    if (urls.size === 11) break;
  }
  return [...urls];
}

export function merchantOffer(product: Product) {
  // The production checkout only accepts UAH. Converted prices are estimates.
  if (product.isPublished !== true || product.currency !== "UAH" ||
      !/^\d+(?:\.\d{1,2})?$/.test(product.price) || !(Number(product.price) > 0) ||
      Math.round(Number(product.price) * 100) > 2147483647) return;
  const status = product.availability ?? "IN_STOCK";
  if (!Object.hasOwn(statuses, status)) return;
  let date;
  if (status === "PREORDER" || status === "BACKORDER") {
    const time = Date.parse(product.availabilityDate ?? "");
    if (!(time > Date.now())) return;
    date = new Date(time).toISOString().replace(".000Z", "Z");
  }
  return {
    price: Number(product.price).toFixed(2), priceCurrency: product.currency,
    availability: "https://schema.org/" + statuses[status], status, date,
  };
}

function validGtin(value: string) {
  if (!/^(?:\d{8}|\d{12,14})$/.test(value) || /^0+$/.test(value)) return false;
  const sum = [...value].reverse().reduce((total, digit, index) =>
    total + Number(digit) * (index % 2 ? 3 : 1), 0);
  return sum % 10 === 0;
}

function itemXml(product: Product, locale: Locale, origin: string, category?: string) {
  const offer = merchantOffer(product);
  if (!offer || !/^[\w-]{1,50}$/.test(product.id)) return;
  const title = clean(product.title ?? "", 150);
  const description = clean(productDescriptionText(product.description), 5000);
  const [main, ...other] = images(product);
  if (!title || !description || !main) return;
  const fields = [
    tag("id", product.id), copy("title", title, locale), copy("description", description, locale),
    tag("link", origin + localizePath(catalogPath(product), locale)), tag("image_link", main),
    ...other.map(url => tag("additional_image_link", url)),
    tag("availability", offer.status.toLowerCase()), tag("condition", "new"),
    tag("price", offer.price + " " + offer.priceCurrency),
  ];
  if (offer.date) fields.push(tag("availability_date", offer.date));
  if (product.isMadeToOrder && offer.status !== "OUT_OF_STOCK" && product.productionDayType !== "CALENDAR") {
    const min = product.productionTimeMinDays ?? 14;
    const max = product.productionTimeMaxDays ?? 14;
    if (Number.isInteger(min) && Number.isInteger(max) && min >= 0 && min <= max) {
      fields.push(tag("min_handling_time", String(min)), tag("max_handling_time", String(max)));
    }
  }
  if (category?.trim()) fields.push(tag("product_type", clean(category, 750)));
  if (product.brand?.trim()) fields.push(tag("brand", clean(product.brand, 70)));
  const gtin = product.gtin?.replace(/[\s-]/g, "");
  if (gtin && validGtin(gtin)) fields.push(tag("gtin", gtin));
  if (product.mpn?.trim() && product.mpn.trim().length <= 70) fields.push(tag("mpn", clean(product.mpn, 70)));
  if (product.identifierExists === false && !gtin && !product.mpn?.trim()) fields.push(tag("identifier_exists", "no"));
  return "<item>\n" + fields.join("\n") + "\n</item>";
}

export function merchantFeed(products: Product[], catalog: Awaited<ReturnType<typeof translations>>, locale: Locale, origin: string) {
  const items = new Map<string, string>();
  for (const source of products) {
    if (source.locale && source.locale !== "en") continue;
    const product = catalog.translated(source, locale);
    if (!product) continue;
    const category = source.category && catalog.translated(source.category, locale);
    const item = itemXml(product, locale, origin, category?.name);
    if (item) items.set(product.id, item);
  }
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:g="http://base.google.com/ns/1.0">
<channel>
<title>Karpat Master (${locale})</title>
<link>${escapeXml(origin + localizePath("/", locale))}</link>
<description>${channelNames[locale]}</description>
<language>${locale}</language>
${[...items.values()].join("\n")}
</channel>
</rss>`;
  return { xml, count: items.size };
}
