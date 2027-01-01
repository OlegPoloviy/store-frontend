// Node 24. Simulate Next after(), time and the network without touching a database.
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

const afterModule = "data:text/javascript,export const callbacks = []; export const after = fn => callbacks.push(fn)";
const timerModule = "data:text/javascript,export const setTimeout = async ms => {globalThis.advanceCatalogClock(ms)}";
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "./config" && context.parentURL?.endsWith("/i18n/catalog.ts")) return next("./config.ts", context);
    if (context.parentURL?.endsWith("/i18n/worker.ts")) {
      if (specifier === "next/server") return { url: afterModule, shortCircuit: true };
      if (specifier === "node:timers/promises") return { url: timerModule, shortCircuit: true };
      if (["./catalog", "./gemini"].includes(specifier)) return next(specifier + ".ts", context);
    }
    if (specifier === "server-only") return { url: "data:text/javascript,export{}", shortCircuit: true };
    return next(specifier, context);
  },
});
const { callbacks } = await import(afterModule);
const { startJob, schedule, verifyContinuation, jobStatus } = await import("../lib/i18n/worker.ts");
const origin = "https://worker.test";
const task = {
  kind: "category", item_id: "item", source_hash: "v1", fields: { name: "Chairs" },
  locales: ["de", "fr", "it", "pl"],
};
const translated = {
  fields: { name: "Stühle" }, h1: "Stühle", metaTitle: "Stühle", metaDescription: "Stühle", slug: "stuhle",
};

for (const [failures, status] of [[5, 429], [6, 429], [6, 503], [1, 403]]) {
  test(`worker handles ${failures} consecutive ${status} responses and duplicate starts`, async t => {
    let now = 100000000;
    globalThis.advanceCatalogClock = ms => { now += ms; };
    t.after(() => { delete globalThis.advanceCatalogClock; });
    t.mock.method(Date, "now", () => now);
    process.env.SUPABASE_SERVICE_ROLE_KEY = "mock-key";
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.test";
    process.env.GEMINI_API_KEY = "mock-key";
    let job = { revision: "initial", state: { status: "idle" }, lease_until: null };
    const attempts = [];
    const writes = [];
    t.mock.method(globalThis, "fetch", async (input, init) => {
      const url = new URL(input);
      const body = init.body && JSON.parse(init.body);
      if (url.pathname.endsWith("/catalog_translation_job")) {
        if (init.method !== "PATCH") return Response.json(job);
        if (url.searchParams.get("revision") !== "eq." + job.revision) return Response.json(null);
        job = body;
        return Response.json({ revision: job.revision });
      }
      if (url.pathname.endsWith("/catalog_translations")) {
        if (init.method === "POST") writes.push(body);
        return Response.json([]);
      }
      if (url.origin === origin) {
        const revision = verifyContinuation(init.headers.Authorization);
        assert.equal(revision, job.revision);
        assert.equal(verifyContinuation("Bearer " + revision + "." + "0".repeat(64)), null);
        schedule(revision, origin);
        return new Response(null, { status: 202 });
      }
      assert.equal(url.hostname, "generativelanguage.googleapis.com");
      attempts.push(now);
      if (attempts.length > 1 && attempts.length <= failures + 1) {
        assert.equal(job.state.saved, 4);
        assert.equal(job.state.pending.length, 1);
        return Response.json({}, { status });
      }
      const result = Object.fromEntries(task.locales.map(lang => [lang, translated]));
      return Response.json({ candidates: [{ finishReason: "STOP", content: { parts: [{ text: JSON.stringify(result) }] } }] });
    });
    const tasks = [task, { ...task, item_id: "second" }];
    await startJob(tasks, origin);
    await startJob(tasks, origin);
    let runs = 0;
    while (callbacks.length) {
      assert.ok(++runs < 20);
      await callbacks.shift()();
    }
    const progress = await jobStatus();
    if (status === 403) {
      assert.equal(progress.status, "paused");
      assert.equal(progress.saved, 4);
      assert.equal(attempts.length, 2);
      return;
    }
    assert.deepEqual(attempts.slice(2, 7).map((time, i) => time - attempts[i+1]), [15000, 30000, 60000, 120000, 240000]);
    assert.equal(progress.status, "done");
    assert.equal(progress.saved, 8);
    assert.equal(progress.error, undefined);
    assert.equal(attempts.length, failures + 2);
    assert.equal(attempts[1] - attempts[0], 5000);
    assert.deepEqual(writes.map(rows => rows.length), [4, 4]);
  });
}

test("admin polling recovers a legacy 503 checkpoint without resetting progress", async t => {
  process.env.SUPABASE_SERVICE_ROLE_KEY = "mock-key";
  process.env.NEXT_PUBLIC_SUPABASE_URL = "https://db.test";
  const state = {
    status: "paused", error: "Gemini HTTP 503", saved: 60, total: 126, failures: [],
    retries: 0, nextAt: 0, pending: Array(111).fill(task),
  };
  let job = { revision: "initial", state, lease_until: null };
  t.mock.method(globalThis, "fetch", async (_, init) => {
    if (init.method !== "PATCH") return Response.json(job);
    job = JSON.parse(init.body);
    return Response.json({ revision: job.revision });
  });
  const progress = await jobStatus(origin);
  assert.equal(progress.status, "running");
  assert.equal(progress.completed, 15);
  assert.equal(progress.saved, 60);
  assert.deepEqual(job.state.pending, state.pending);
  assert.equal(callbacks.length, 1);
  callbacks.pop();
});
