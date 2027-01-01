import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { test } from "node:test";
import ts from "typescript";
import { parseDocument, DomUtils } from "htmlparser2";

// Load the same JSX description parser used by the product page in Node 24.
registerHooks({
  resolve(name, context, next) {
    if (name === "./i18n/config") return next(name + ".ts", context);
    if (name === "./util/productDescription") return next(name + ".tsx", context);
    return next(name, context);
  },
  load(url, context, next) {
    if (!url.endsWith(".tsx")) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
      compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
    });
    return { format: "module", shortCircuit: true, source: outputText };
  },
});
const { merchantFeed } = await import("../lib/merchant.ts");
const origin = "https://example.test";
const product = {
  id: "abc", isPublished: true, price: "29.5", currency: "UAH", marketPrices: {USD:"0.65",PLN:"2.73",EUR:"0.61"}, title: "Oak & ash",
  description: "<p>Wood &amp; glass</p><script>hidden</script><p>50 cm</p>",
  images: [
    { url: "https://example.test/second.jpg" }, { url: "javascript:alert(1)" },
    { url: "https://example.test/main.jpg?a=1&b=2", isMain: true },
    { url: "https://example.test/second.jpg" },
  ],
  category: { name: "Tables" }, brand: "A & B", gtin: "4006381333931",
};
const catalog = { translated: (item, lang) => lang === "en" ? item : item.versions?.[lang] };
function feed(items, lang = "en") {
  return merchantFeed(items, catalog, lang, origin);
}

test("RSS uses checkout prices, stable IDs, sanitized copy and distinct images", () => {
  const { xml, count } = feed([product, product]);
  assert.equal(count, 1);
  const doc = parseDocument(xml, { xmlMode: true });
  const values = name => DomUtils.getElementsByTagName("g:" + name, doc).map(el => DomUtils.textContent(el));
  assert.deepEqual(values("price"), ["0.65 USD"]);
  assert.deepEqual(values("id"), ["abc"]);
  assert.deepEqual(values("gtin"), [product.gtin]);
  assert.deepEqual(values("link"), [origin + "/en/products/oak-ash"]);
  assert.deepEqual(values("description"), ["Wood & glass 50 cm"]);
  assert.deepEqual(values("image_link"), [product.images[2].url]);
  assert.deepEqual(values("additional_image_link"), [product.images[0].url]);
  assert.ok(xml.includes("Oak &amp; ash"));
});

test("only translated products, with localized slugs and Gemini attribution", () => {
  for (const lang of ["de", "fr", "it", "pl"]) {
    const version = { ...product, title: "T", description: "D", seo: { slug: "local" } };
    const { xml, count } = feed([product, { ...product, versions: { [lang]: version } }], lang);
    assert.equal(count, 1);
    assert.ok(xml.includes(lang === "pl" ? "2.73 PLN" : "0.61 EUR"));
    assert.ok(xml.includes(origin + "/" + lang + "/products/local"));
    assert.match(xml, /<g:structured_title>.*trained_algorithmic_media.*<g:content>T<\/g:content>/);
    assert.match(xml, /<g:structured_description>.*trained_algorithmic_media.*<g:content>D<\/g:content>/);
    assert.doesNotMatch(xml, /Tables|Oak|<g:title>|<g:description>/);
    assert.equal(feed([product], lang).count, 0);
  }
});

test("missing market prices cannot silently leak source prices", () => {
  assert.throws(() => feed([{ ...product, marketPrices: undefined }]), /Market price missing/);
});

test("omit incomplete items and unsupported checkout offers", () => {
  for (const patch of [{ marketPrices: { USD: "0" } }, { isPublished: false },
    { title: " " }, { description: "<script>x</script>" }, { images: [] }, { availability: "PREORDER" },
    { availability: "BACKORDER", availabilityDate: "2022-01-01" }]) {
    assert.equal(feed([{ ...product, ...patch }]).count, 0);
  }
});

test("inventory, handling time, identifiers and preorder dates", () => {
  const made = { ...product, isMadeToOrder: true, productionTimeMinDays: 3, productionTimeMaxDays: 8 };
  const date = new Date(Date.now() + 86400000).toISOString();
  const { xml } = feed([{ ...made, availability: "PREORDER", availabilityDate: date, gtin: "4006381333930" }]);
  assert.ok(xml.includes("<g:availability_date>" + date.replace(".000Z", "Z")));
  assert.match(xml, /<g:min_handling_time>3</);
  assert.match(xml, /<g:max_handling_time>8</);
  assert.doesNotMatch(xml, /g:gtin/);
  const sold = feed([{ ...made, availability: "OUT_OF_STOCK", gtin: null, identifierExists: false }]);
  assert.match(sold.xml, /<g:availability>out_of_stock</);
  assert.match(sold.xml, /<g:identifier_exists>no</);
  assert.doesNotMatch(sold.xml, /handling_time/);
});

test("legacy delivery notices use worldwide shipping in every feed", () => {
  for (const [lang, description, expected] of [
    ["en", "Delivery within Ukraine.", "Worldwide shipping."],
    ["en", "Delivery throughout Ukraine.", "Worldwide shipping."],
    ["en", "Handmade with delivery throughout Ukraine.", "Handmade with worldwide shipping."],
    ["en", "Handmade in Ukraine, with nationwide delivery.", "Handmade in Ukraine, with worldwide delivery."],
    ["de", "Lieferung in der gesamten Ukraine.", "Weltweiter Versand."],
    ["fr", "Livraison dans toute l'Ukraine.", "Livraison dans le monde entier."],
    ["it", "Consegna in tutta l'Ucraina.", "Spedizione in tutto il mondo."],
    ["pl", "Dostawa na terenie całej Ukrainy.", "Dostawa na cały świat."],
  ]) {
    const item = { ...product, description };
    const { xml } = feed([{ ...item, versions: { [lang]: item } }], lang);
    assert.ok(xml.includes(expected), description);
  }
});
