import assert from "node:assert/strict";
import { parseDocument, DomUtils as dom } from "htmlparser2";

if (!process.env.TEST_SITE_URL) process.exit(0);
const origin = new URL(process.env.TEST_SITE_URL).origin;
async function read(path, xmlMode = false) {
  const res = await fetch(origin + path, { redirect: "manual", headers: { cookie: "site-locale=it" } });
  assert.equal(res.status, 200, path);
  return parseDocument(await res.text(), { xmlMode });
}
const tags = (doc, name) => dom.getElementsByTagName(name, doc.children);
const text = (doc, name) => dom.textContent(tags(doc, name)[0]).trim();

for (const [lang, currency] of Object.entries({ pl: "PLN", it: "EUR", en: "USD", de: "EUR", fr: "EUR" })) {
  const [map, feed, grid] = await Promise.all([
    read("/sitemap-" + lang + ".xml", true),
    read("/feeds/google-shopping-" + lang + ".xml", true),
    read("/" + lang + "/products"),
  ]);
  const urls = tags(map, "loc").map(el => dom.textContent(el));
  assert.equal(urls.length, new Set(urls).size);
  assert.ok(urls.every(url => url.startsWith(origin + "/" + lang) && !url.includes("--")));
  const offers = tags(feed, "item");
  assert.ok(offers.length);
  const cards = new Map(tags(grid, "a").filter(a => tags(a, "h3").length)
    .map(a => [origin + a.attribs.href, dom.textContent(a.parent.parent).replace(/\s/g, "")]));
  assert.equal(cards.size, urls.filter(url => url.includes("/products/")).length);
  for (const offer of offers) {
    const link = text(offer, "g:link");
    assert.ok(urls.includes(link), link);
    const [price, unit] = text(offer, "g:price").split(" ");
    assert.equal(unit, currency);
    const formatted = Number(price).toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    assert.ok(cards.get(link)?.includes(formatted.replace(/\s/g, "") + unit), link);
  }
  const link = text(offers[0], "g:link");
  const page = await read(new URL(link).pathname);
  const json = tags(page, "script").find(s => s.attribs.type === "application/ld+json");
  const { offers: structured } = JSON.parse(dom.textContent(json));
  assert.equal(structured.url, link);
  assert.equal(structured.price + " " + structured.priceCurrency, text(offers[0], "g:price"));
  assert.doesNotMatch(dom.textContent(tags(page, "main")[0]), /\bUAH\b/);
  console.log(lang, currency, urls.length, "URLs,", cards.size, "cards,", offers.length, "matching offers");
}
