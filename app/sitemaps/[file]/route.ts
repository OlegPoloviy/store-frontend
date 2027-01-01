import { isLocale } from "@/lib/i18n/config";
import sitemap from "@/app/sitemap";

export const dynamic = "force-dynamic";

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const locale = /^([a-z]{2})\.xml$/.exec((await params).file)?.[1];
  if (!isLocale(locale)) return new Response(null, { status: 404 });
  const urls = (await sitemap()).filter(({ url }) => new URL(url).pathname.split("/")[1] === locale);
  const entries = urls.map(({ url }) => `<url><loc>${url.replaceAll("&", "&amp;")}</loc></url>`);
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>`, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
