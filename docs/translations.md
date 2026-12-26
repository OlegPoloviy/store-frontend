# Storefront languages and search indexing

English uses the original root. German, French, Polish and Italian use `/de`, `/fr`, `/pl` and `/it`. The URL determines the language even if a visitor has another language saved in a cookie. The admin interface still uses the cookie. Language-only hreflang codes target speakers across countries. English is also the x-default.

## Deploy once

1. Run [the migration](../supabase/migrations/202612260001_catalog_translations.sql) once in the Supabase project used for storefront authentication. The table is new. Its RLS policy uses the existing signed top-level `user_role = ADMIN` JWT claim. Sign in again if the claim was recently added.
2. Keep the existing API and Supabase public settings. Configure the following **server-only** variables in the deployment environment and restart Next.js. Never prefix these keys with NEXT_PUBLIC or commit their values.

| Variable | Value |
| --- | --- |
| SITE_URL | Canonical HTTPS origin, such as https://shop.example.com. Defaults to the Vercel production domain or the local development origin. |
| SUPABASE_SERVICE_ROLE_KEY | Server key for the same Supabase project. Used to read translations only for items returned by the store API. Writes use the signed-in administrator’s session. |
| DEEPL_AUTH_KEY | DeepL API Free or Pro key. Keys ending in `:fx` use the Free endpoint. |

3. Sign in as an administrator. Open **Product management → Translate catalog**. Check the count and confirm the DeepL request. Only published catalog text and image alternative text are sent. DeepL may charge for translated characters. Keep the tab open until the progress indicator finishes.
4. Check a product and category in all five languages. Submit `/sitemap.xml` in Google Search Console. The sitemap is also listed in `/robots.txt`.

## Adding or editing products

Publish in English, then run **Translate catalog** again. One run covers categories and products in all four target languages. Each completed item and language is saved independently. A retry skips saved translations whose source text is unchanged. Price, availability and inventory changes do not trigger translation. If DeepL reports HTTP 456, check the account quota before retrying.

The server derives the heading, title, description and readable slug from translated catalog fields. A stable ID keeps entries with equal names distinct. Previous product IDs, old slugs and legacy category names that still exist redirect to the canonical URL. Missing or stale translations display English catalog text with `noindex` on detail pages and stay out of the localized sitemap and hreflang sets. Storefront reads never call DeepL.

## Development

Use the English interface text as the i18next key. Add the matching text to each of the four JSON dictionaries in `lib/i18n`, preserving interpolation tokens. Public navigation uses StoreLink or localizePath. Keep the proxy matcher and Next.js rewrite allowlist in sync with new routes.

Run `node tests/catalog-seo.mjs` for dictionary parity. Set `TEST_SITE_URL` to the running canonical origin to also check server HTML, sitemap, language cookies, canonical links and reciprocal alternates. This requires at least one fully translated category and product.
