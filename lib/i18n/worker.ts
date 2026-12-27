import "server-only";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { createClient } from "@supabase/supabase-js";
import { after } from "next/server";
import { catalogSeo, serviceKey, type Row } from "./catalog";
import { generateCatalogVersions, TemporaryGeminiError, retryDelay, type Target } from "./gemini";

export type Task = Omit<Row, "locale"> & { locales: Target[] };
type Progress = {
  status: "running" | "done" | "paused";
  total: number;
  saved: number;
  failures: string[];
  retries: number;
  nextAt: number;
  error?: string;
};
type State = { status: "idle" } | (Progress & { pending: Task[] });
type Checkpoint = { revision: string; lease_until: string | null; state: State };
const table = "catalog_translation_job";
const interval = 5000;

function database() {
  const key = serviceKey();
  if (!key) throw new Error("Missing Supabase service key");
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

async function readJob() {
  const { data, error } = await database().from(table).select("*").eq("id", true).single();
  if (error) throw new Error("Check catalog worker migration: " + error.code);
  return data as Checkpoint;
}

// Changing revision atomically fences off stale workers and concurrent admin clicks.
async function checkpoint(previous: string, state: State, hold: boolean) {
  const revision = randomUUID();
  const lease_until = hold ? new Date(Date.now() + 120000).toISOString() : null;
  const { data, error } = await database().from(table).update({ revision, state, lease_until })
    .eq("id", true).eq("revision", previous).select("revision").maybeSingle();
  if (error) throw new Error("Cannot save catalog progress: " + error.code);
  return data ? revision : null;
}

function leased(job: Checkpoint) {
  return job.lease_until && Date.parse(job.lease_until) > Date.now();
}

export async function jobStatus(origin?: string) {
  if (!serviceKey()) return null;
  const job = await readJob();
  const state = job.state;
  if (state.status === "idle") return null;
  // Recover jobs paused by the old worker without replacing their queue or counters.
  if (origin && !leased(job)) {
    if (state.status === "paused" && /^Gemini HTTP (408|429|500|502|503|504)$/.test(state.error ?? "")) {
      state.status = "running";
      const revision = await checkpoint(job.revision, state, false);
      if (revision) schedule(revision, origin);
    } else if (state.status === "running") schedule(job.revision, origin);
  }
  const { pending, ...progress } = state;
  return { ...progress, completed: state.total - pending.length,
    stalled: state.status === "running" && !leased(job) };
}

export async function startJob(tasks: Task[], origin: string) {
  const job = await readJob();
  if (job.state.status === "running") {
    if (!leased(job)) schedule(job.revision, origin);
    return;
  }
  const revision = await checkpoint(job.revision, {
    status: "running", total: tasks.length, pending: tasks, saved: 0, failures: [],
    retries: 0, nextAt: job.state.status === "idle" ? 0 : job.state.nextAt,
  }, false);
  if (revision) schedule(revision, origin);
}

export async function resumeJob(origin: string) {
  const job = await readJob();
  if (leased(job) || job.state.status !== "paused") return;
  const revision = await checkpoint(job.revision, {
    ...job.state, status: "running", retries: 0, error: undefined,
  }, false);
  if (revision) schedule(revision, origin);
}

function signature(revision: string) {
  const key = serviceKey();
  if (!key) throw new Error("Missing Supabase service key");
  return createHmac("sha256", key).update("catalog-worker:" + revision).digest("hex");
}

export function verifyContinuation(auth: string | null) {
  const match = auth?.match(/^Bearer ([a-f0-9-]{36})\.([a-f0-9]{64})$/);
  if (!match || !serviceKey()) return null;
  return timingSafeEqual(Buffer.from(signature(match[1])), Buffer.from(match[2])) ? match[1] : null;
}

export function schedule(revision: string, origin: string) {
  after(async () => {
    try {
      await run(revision, origin);
    } catch (error) {
      console.error("Catalog worker interrupted", error instanceof Error ? error.message : "unknown");
    }
  });
}

async function run(expected: string, origin: string) {
  const job = await readJob();
  const state = job.state;
  if (job.revision !== expected || state.status !== "running" || leased(job)) return;
  let revision = await checkpoint(expected, state, true);
  const db = database();
  // Leave enough time for one in-flight generation and the next invocation.
  const deadline = Date.now() + 100000;
  while (revision && state.pending.length) {
    const delay = Math.max(0, state.nextAt - Date.now());
    if (Date.now() >= deadline) {
      const next = await checkpoint(revision, state, false);
      if (next) {
        // The single-use revision is server-only. Never forward it to a redirect.
        for (let attempt = 0; attempt < 4; attempt++) {
          if (attempt) await sleep(2000 * 2 ** attempt);
          const result = await fetch(new URL("/api/catalog-worker", origin), {
            method: "POST", headers: { Authorization: "Bearer " + next + "." + signature(next) },
            redirect: "error", signal: AbortSignal.timeout(5000),
          }).catch(() => null);
          if (result?.ok) return;
        }
        throw new Error("Worker restart failed");
      }
      return;
    }
    if (delay) await sleep(Math.min(delay, 30000));
    if (Date.now() < state.nextAt || Date.now() >= deadline) {
      revision = await checkpoint(revision, state, true);
      continue;
    }
    const task = state.pending[0];
    try {
      const { kind, item_id, source_hash } = task;
      const { data, error } = await db.from("catalog_translations").select("locale, fields")
        .match({ kind, item_id, source_hash });
      if (error) throw new Error("Supabase read: " + error.code);
      const missing = task.locales.filter(lang => !data.some(row => row.locale === lang && catalogSeo(row.fields)));
      if (missing.length) {
        revision = await checkpoint(revision, state, true);
        if (!revision) return;
        state.nextAt = Date.now() + interval;
        const { valid, invalid } = await generateCatalogVersions(task, missing);
        if (valid.length) {
          const result = await db.from("catalog_translations").upsert(
            valid.map(version => ({ kind, item_id, source_hash, ...version })),
          );
          if (result.error) throw new Error("Supabase write: " + result.error.code);
          state.saved += valid.length;
        }
        if (invalid.length) state.failures.push(item_id + " (" + invalid.join(", ") + ")");
      }
      state.pending.shift();
      state.retries = 0;
      delete state.error;
      if (!state.pending.length) state.status = "done";
    } catch (error) {
      state.error = error instanceof Error ? error.message.slice(0, 160) : "Translation failed";
      if (error instanceof TemporaryGeminiError) {
        state.nextAt = Date.now() + retryDelay(state.retries, error.retryAfterMs);
        state.retries++;
      } else {
        state.status = "paused";
      }
    }
    if (!revision) return;
    if (state.status !== "running") {
      await checkpoint(revision, state, false);
      return;
    }
    revision = await checkpoint(revision, state, true);
  }
}
