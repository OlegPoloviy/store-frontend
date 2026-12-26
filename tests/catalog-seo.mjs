// Run against a configured storefront with at least one fully translated product and category.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseDocument, DomUtils } from "htmlparser2";

const languages = ["en", "de", "fr", "pl", "it"];
const placeholders = value => (value.match(/{{[^}]+}}/g) ?? []).sort();
const dictionary = lang => JSON.parse(readFileSync(new URL(`../lib/i18n/${lang}.json`, import.meta.url)));
const keys = Object.keys(dictionary("de")).sort();
for (const lang of languages.slice(1)) {
  const messages = dictionary(lang);
  assert.deepEqual(Object.keys(messages).sort(), keys);
  for (const key of keys) {
    assert.ok(messages[key].trim(), key);
    assert.deepEqual(placeholders(messages[key]), placeholders(key), lang + " " + key);
  }
}

if (!process.env.TEST_SITE_URL) {
  console.log("Dictionaries passed. Set TEST_SITE_URL for live HTML checks.");
  process.exit(0);
}
const origin = new URL(process.env.TEST_SITE_URL).origin;
async function get(path) {
  const response = await fetch(origin + path, {
    redirect: "manual", headers: { "User-Agent": "Googlebot", Cookie: "site-locale=it" },
  });
  assert.equal(response.status, 200, path);
  return response.text();
}
const sitemap = await get("/sitemap.xml");
const urls = new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]));
assert.ok((await get("/robots.txt")).includes(origin + "/sitemap.xml"));
const pages = ["/", "/products", "/categories", "/about"];
for (const section of ["products", "categories"]) {
  const entry = [...urls].find(url => url.startsWith(origin + "/" + section + "/") &&
    languages.slice(1).every(lang => [...urls].some(other =>
      other.startsWith(origin + "/" + lang + new URL(url).pathname.split("--")[0] + "--"))));
  assert.ok(entry, "Need a translated entry for " + section);
  pages.push(new URL(entry).pathname);
}
for (const path of pages) {
  let expected;
  for (const lang of languages) {
    const url = expected?.[lang] ?? origin + path;
    assert.ok(urls.has(url), url);
    const doc = parseDocument(await get(new URL(url).pathname));
    const tags = name => DomUtils.getElementsByTagName(name, doc.children);
    assert.equal(tags("html")[0].attribs.lang, lang);
    for (const name of ["title", "h1"]) assert.ok(DomUtils.textContent(tags(name)[0]).trim(), url);
    const metas = tags("meta").map(node => node.attribs);
    assert.ok(metas.find(m => m.name === "description")?.content);
    assert.ok(!metas.some(m => m.name === "robots" && m.content.includes("noindex")));
    const links = tags("link").map(node => node.attribs);
    assert.equal(links.find(l => l.rel === "canonical")?.href, url);
    const versions = Object.fromEntries(links.filter(l => l.hreflang).map(l => [l.hreflang, l.href]));
    assert.equal(versions[lang], url);
    assert.equal(versions["x-default"], origin + path);
    expected ??= versions;
    assert.deepEqual(versions, expected);
  }
  console.log("Passed all five languages", path);
}
