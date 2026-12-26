import "server-only";
import type { Row } from "./catalog";

export async function translateFields(fields: Row["fields"], locale: Row["locale"]) {
  const key = process.env.DEEPL_AUTH_KEY;
  if (!key || locale === "en") throw new Error("Check DEEPL_AUTH_KEY and target language.");
  const host = key.endsWith(":fx") ? "api-free.deepl.com" : "api.deepl.com";
  const texts = [...new Set(Object.values(fields).flat().filter(text => text.trim()))];
  const translated = new Map<string, string>();
  for (const html of [false, true]) {
    const pending = texts.filter(text => /<\/?[a-z][^>]*>/i.test(text) === html);
    while (pending.length) {
      const batch: string[] = [];
      let size = 0;
      while (batch.length < 50 && pending.length) {
        const bytes = Buffer.byteLength(JSON.stringify(pending[0])) + 1;
        if (size + bytes > 125000) break;
        size += bytes;
        batch.push(pending.shift()!);
      }
      if (!batch.length) throw new Error("A catalog field exceeds DeepL's request limit.");
      const response = await fetch(`https://${host}/v2/translate`, {
        method: "POST",
        headers: { Authorization: "DeepL-Auth-Key " + key, "Content-Type": "application/json" },
        body: JSON.stringify({
          text: batch, source_lang: "EN", target_lang: locale.toUpperCase(),
          ...(html && { tag_handling: "html" }),
        }),
        signal: AbortSignal.timeout(25000),
      });
      if (!response.ok) throw new Error("DeepL HTTP " + response.status);
      const { translations } = await response.json();
      batch.forEach((text, i) => {
        const value = translations?.[i]?.text;
        if (typeof value !== "string" || !value.trim()) throw new Error("Incomplete DeepL response.");
        translated.set(text, value);
      });
    }
  }
  const lookup = (text: string) => translated.get(text) ?? text;
  return Object.fromEntries(Object.entries(fields).map(([key, value]) => [
    key, Array.isArray(value) ? value.map(lookup) : lookup(value),
  ]));
}
