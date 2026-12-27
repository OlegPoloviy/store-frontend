# Google Merchant Center feeds

Set `SITE_URL=https://www.karpatmaster.com` on the production storefront and configure the [catalog translation credentials](translations.md). Deploy the frontend. Verify and claim the shop domain in Merchant Center. Register each URL as a separate primary product data source fetched on a schedule. Select the matching content language and only countries where checkout and delivery work.

| Language | Source URL |
| --- | --- |
| English | https://www.karpatmaster.com/feeds/google-shopping-en.xml |
| German | https://www.karpatmaster.com/feeds/google-shopping-de.xml |
| French | https://www.karpatmaster.com/feeds/google-shopping-fr.xml |
| Polish | https://www.karpatmaster.com/feeds/google-shopping-pl.xml |
| Italian | https://www.karpatmaster.com/feeds/google-shopping-it.xml |

The legacy backend feed at `/feeds/google-shopping.xml` remains available. Avoid duplicating offers for the same language and market. Fetch daily and refresh after large catalog updates. The CDN may cache successful responses for 15 minutes. The HTTP header `X-Product-Count` reports eligible offers. An unavailable catalog, failed translation query or zero eligible items returns 503 to prevent an empty import. Check the server logs before retrying. Remove discontinued offers directly in Merchant Center if the entire feed is retired.

## Before enabling a country

- Confirm live payment, shipping costs, delivery times, taxes and returns for that destination. Configure delivery and return policies in Merchant Center to match the shop. The production payment flow accepts UAH. [Google currency conversion](https://support.google.com/merchants/answer/7055540?hl=en) can display local prices where supported.
- Check the [product data specification](https://support.google.com/merchants/answer/7052112?hl=en), accessible images, new condition and product identifiers. Supply manufacturer-assigned GTIN and MPN where applicable. Set [identifier_exists](https://support.google.com/merchants/answer/6324478?hl=en) to false only after confirming no identifiers were assigned.
- Check Merchant Center diagnostics after the first fetch. Test a purchase in each language and confirm the submitted price and availability.

## Updating the catalog

The feeds read published English products and current, saved [Gemini translations](translations.md). Use **Product management → Translate catalog** after adding or editing products. The next scheduled fetch includes eligible translations. Stale or absent translations are skipped. Gemini copy uses structured title and description with AI attribution. The feed itself never calls Gemini.

Run `node --test tests/*.mjs` with Node 24 for local checks.
