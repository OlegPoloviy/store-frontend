# Storefront languages and search indexing

English uses `/en`. Unprefixed storefront URLs permanently redirect to English for all visitors. German, French, Polish and Italian use `/de`, `/fr`, `/pl` and `/it`. The URL determines the language even if a visitor has another language saved in a cookie. The admin interface still uses the cookie. Language-only hreflang codes target speakers across countries. English is also the x-default.

## Deploy once

1. Run [the table migration](../supabase/migrations/202612260001_catalog_translations.sql) then [schema access](../supabase/migrations/202612260002_catalog_schema_usage.sql) and [the worker migration](../supabase/migrations/202612260003_catalog_translation_job.sql) once in the Supabase project used for storefront authentication. The table is new. Its RLS policy uses the existing signed top-level `user_role = ADMIN` JWT claim. Sign in again if the claim was recently added.
2. Keep the existing API and Supabase public settings. Configure the following **server-only** variables in the deployment environment and restart Next.js. Never prefix these keys with NEXT_PUBLIC or commit their values.

| Variable | Value |
| --- | --- |
| SITE_URL | Canonical HTTPS origin, such as https://shop.example.com. Defaults to the Vercel production domain or the local development origin. |
| SUPABASE_SERVICE_ROLE_KEY | Server key for the same Supabase project. Used server-side to read and save translations and maintain the job checkpoint. Only verified admins can start a job. |
| GEMINI_API_KEY | Gemini Developer API key from Google AI Studio. |
| GEMINI_MODEL | Defaults to `gemini-3.5-flash-lite`. Choose a model supporting generateContent with JSON Schema. |

3. Replace the dummy keys in `.env.local` (see `.env.example`). Restart the server. Sign in as an administrator. Open **Product management → Translate catalog**. Choose a single product or the entire catalog. Check the count and confirm the Gemini request. Only published catalog text and image alternative text are sent. Gemini may charge for input and output tokens. Once the job starts, you can close the tab. Reopen the dialog to see progress.
4. Check a product and category in all five languages. Submit `/sitemap.xml` in Google Search Console. The sitemap is also listed in `/robots.txt`.

## Adding or editing products

Publish in English, then run **Translate catalog** again. One run covers categories and products in all four target languages. Each completed item and language is saved independently. A retry skips saved translations whose source text is unchanged. Price, availability and inventory changes do not trigger translation. Each item generates all missing languages in one Gemini request. Starts are at least five seconds apart. Gemini connection failures and HTTP 408, 429, 500, 502, 503 and 504 retry after 15, 30, 60, 120 and 240 seconds, then every eight minutes. Longer provider delays take precedence. Retries keep the same pending item and counters. Persistent quota errors can consume function time. Correct configuration or permission failures before selecting Resume. Check the quota and start the same selection again. Invalid languages are listed by item ID and skipped until the next run. Valid languages are saved.

The job runs in Next.js after the admin response. The server must stay online. Each worker checkpoints in Supabase and hands off to POST /api/catalog-worker using a single-use job revision. The server must be able to reach its own SITE_URL without a login redirect. Set the function duration to at least 240 seconds. The admin layout shows progress across pages. Opening or refreshing an admin page automatically recovers an expired worker lease or a legacy job paused by a temporary Gemini HTTP error. If all four handoff attempts fail while the admin is offline, recovery waits for an admin visit. One job runs per Supabase project. The queue captures the English text at launch. Changes made during processing are picked up on the next run.

Gemini returns translated fields, H1, meta title, meta description and slug for each target language. The server validates their structure, length limits, markup and numeric values before writing the existing JSONB column. Existing translations without SEO remain visible until the next run, which replaces them with Gemini versions. English continues to use the source catalog. Review technical claims and language quality after generation.

The server constructs canonical, hreflang, Open Graph and sitemap URLs from the saved slug and locale. A stable ID keeps entries with equal names distinct. Legacy UUID links (including UUID plus slug) and existing category names redirect to localized slug-only URLs. Keep each market’s slugs unique. Missing or stale translations stay out of localized listings, detail pages, feeds, sitemaps and hreflang sets until refreshed. Existing cart lines retain their SKU and market price. Storefront reads never call Gemini.

## Development

Use the English interface text as the i18next key. Add the matching text to each of the four JSON dictionaries in `lib/i18n`, preserving interpolation tokens. Public navigation uses StoreLink or localizePath. Keep the proxy matcher and Next.js rewrite allowlist in sync with new routes.

Run `node tests/catalog-seo.mjs` for dictionary parity. Set `TEST_SITE_URL` to the running canonical origin to also check server HTML, sitemap, language cookies, canonical links and reciprocal alternates. This requires at least one fully translated category and product.

Run `node --test tests/gemini-catalog.mjs tests/catalog-worker.mjs` on Node 24 to exercise the Gemini request, validation and stored SEO fields with mocked responses.
