// Node 24. Exercise the actual request builder and validator with no network access.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "./config" && context.parentURL?.endsWith("/i18n/catalog.ts")) return next("./config.ts", context);
    if (specifier === "server-only") return { url: "data:text/javascript,export{}", shortCircuit: true };
    return next(specifier, context);
  },
});
const { generateCatalogVersions, RateLimitError, retryDelay } = await import("../lib/i18n/gemini.ts");
const { catalogPath } = await import("../lib/i18n/config.ts");
const { source, translations, CatalogReadError, serviceKey } = await import("../lib/i18n/catalog.ts");
const item = { id: "p1", title: "Oak chair", description: "<p>45 cm</p>", features: ["Oak"] };
const row = source(item);
const answer = {
  fields: { title: "Eichenstuhl", description: "<p>45 cm</p>", features: ["Eiche"] },
  h1: "Stuhl aus Eichenholz", metaTitle: "Eichenstuhl für Ihr Zuhause",
  metaDescription: "Entdecken Sie den Stuhl aus Eichenholz.", slug: "stuhl-eiche",
};
function reply(result) {
  return Response.json({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: JSON.stringify(result) }] } }] });
}

test("Gemini translation and SEO pipeline", async t => {
  process.env.GEMINI_API_KEY = "test-key";
  process.env.GEMINI_MODEL = "gemini-3.5-flash-lite";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "test-key";
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.test";
  let result = answer;
  let saved;
  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (String(url).startsWith("https://example.test/rest/v1/")) return Response.json([saved]);
    assert.equal(String(url), "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent");
    assert.equal(init.headers["x-goog-api-key"], "test-key");
    const request = JSON.parse(init.body);
    assert.deepEqual(request.generationConfig.responseJsonSchema.properties.de.required, ["fields", "h1", "metaTitle", "metaDescription", "slug"]);
    assert.match(request.systemInstruction.parts[0].text, /Never invent/);
    assert.deepEqual(JSON.parse(request.contents[0].parts[0].text), { targets: { de: "German (Germany)" }, kind: row.kind, fields: row.fields });
    return reply({ de: result });
  });
  const { valid: [{ fields }] } = await generateCatalogVersions(row, ["de"]);
  saved = { ...row, locale: "de", fields };
  const db = await translations([item], undefined, true);
  const product = db.translated(item, "de");
  assert.equal(product.title, answer.fields.title);
  assert.equal(product.seo.metaTitle, answer.metaTitle);
  assert.equal(product.seo.metaDescription, answer.metaDescription);
  assert.equal(product.seo.h1, answer.h1);
  assert.equal(catalogPath(product), "/products/stuhl-eiche");
  assert.equal(catalogPath(db.translated(item, "en")), "/products/oak-chair");
  assert.equal(db.translated({ ...item, title: "Changed" }, "de"), undefined);
  for (const bad of [
    { slug: "../bad" }, { h1: "" }, { metaDescription: "a".repeat(161) },
    { metaTitle: "Nur 99 EUR" }, { fields: { ...answer.fields, features: [] } },
    { fields: { ...answer.fields, description: "<p>46 cm</p>" } },
    { fields: { ...answer.fields, description: "<script>45 cm</script>" } },
  ]) {
    result = { ...answer, ...bad };
    assert.deepEqual((await generateCatalogVersions(row, ["de"])).invalid, ["de"]);
  }
  process.env.GEMINI_API_KEY = "replace-me-gemini-api-key";
  await assert.rejects(generateCatalogVersions(row, ["de"]), /GEMINI_API_KEY/);
});

test("reject public keys and surface schema permission failures", async t => {
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "public-test-key";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "public-test-key";
  assert.equal(serviceKey(), undefined);
  process.env.SUPABASE_SERVICE_ROLE_KEY = "server-test-key";
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.test";
  t.mock.method(globalThis, "fetch", async () => Response.json({
    code: "42501", message: "permission denied for schema public",
  }, { status: 403 }));
  await assert.rejects(translations([item], undefined, true),
    error => error instanceof CatalogReadError && error.code === "42501");
});

test("four markets in one request, retaining good versions if one is invalid", async t => {
  process.env.GEMINI_API_KEY = "test-key";
  const locales = ["de", "fr", "pl", "it"];
  const mock = t.mock.method(globalThis, "fetch", async (_, init) => {
    const payload = JSON.parse(init.body);
    assert.deepEqual(payload.generationConfig.responseJsonSchema.required, locales);
    assert.deepEqual(Object.keys(JSON.parse(payload.contents[0].parts[0].text).targets), locales);
    return reply({ de: answer, fr: answer, pl: answer, it: { ...answer, slug: "/bad" } });
  });
  const { valid, invalid } = await generateCatalogVersions(row, locales);
  assert.deepEqual(valid.map(version => version.locale), locales.slice(0, 3));
  assert.deepEqual(invalid, ["it"]);
  assert.equal(mock.mock.callCount(), 1);
});

test("429 observes the larger of Retry-After, Gemini retryDelay and backoff", async t => {
  process.env.GEMINI_API_KEY = "test-key";
  t.mock.method(globalThis, "fetch", async () => Response.json(
    { error: { details: [{ retryDelay: "45.5s" }] } },
    { status: 429, headers: { "Retry-After": "30" } },
  ));
  await assert.rejects(generateCatalogVersions(row, ["de"]), error =>
    error instanceof RateLimitError && error.retryAfterMs === 45500);
  assert.deepEqual([0, 1, 2, 3, 4].map(i => retryDelay(i, 0)), [15000, 30000, 60000, 120000, 240000]);
  assert.equal(retryDelay(0, 45500), 45500);
});
