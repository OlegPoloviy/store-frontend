import { schedule, verifyContinuation } from "@/lib/i18n/worker";
import { siteOrigin } from "@/lib/i18n/seo";

export const maxDuration = 240;

export async function POST(request: Request) {
  const revision = verifyContinuation(request.headers.get("authorization"));
  if (!revision) return new Response(null, { status: 401 });
  schedule(revision, await siteOrigin());
  return new Response(null, { status: 202 });
}
