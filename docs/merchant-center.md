# Google Merchant Center feeds

Set `SITE_URL=https://www.karpatmaster.com` on the production storefront and configure the [catalog translation credentials](translations.md). Deploy the frontend. Verify and claim the shop domain in Merchant Center. Register each URL as a separate primary product data source fetched on a schedule. Select the matching content language and only countries where checkout and delivery work.

| Language and currency | Source URL |
| --- | --- |
| English · USD | https://www.karpatmaster.com/feeds/google-shopping-en.xml |
| German · EUR | https://www.karpatmaster.com/feeds/google-shopping-de.xml |
| French · EUR | https://www.karpatmaster.com/feeds/google-shopping-fr.xml |
| Polish · PLN | https://www.karpatmaster.com/feeds/google-shopping-pl.xml |
| Italian · EUR | https://www.karpatmaster.com/feeds/google-shopping-it.xml |

The legacy storefront URL `/feeds/google-shopping.xml` serves the English USD feed. Regional sitemaps are available at `/sitemap-pl.xml`, `/sitemap-it.xml`, `/sitemap-de.xml`, `/sitemap-fr.xml` and `/sitemap-en.xml`. Avoid duplicating offers for the same language and market. Fetch daily and refresh after large catalog updates. Feeds request fresh catalog data. The HTTP header `X-Product-Count` reports eligible offers. An unavailable catalog, failed translation query or zero eligible items returns 503 to prevent an empty import. Check the server logs before retrying. Remove discontinued offers directly in Merchant Center if the entire feed is retired.

## Before enabling a country

- Confirm live payment, shipping costs, delivery times, taxes and returns for that destination. Configure delivery and return policies in Merchant Center to match the shop. Market prices come from the backend’s fixed NBU rates for 2027-01-01. Checkout uses the same rounded unit prices and includes standard delivery. Activate and test the merchant account in each currency before enabling ads. Update the payment availability notice in the shipping policy when online payments go live.
- Check the [product data specification](https://support.google.com/merchants/answer/7052112?hl=en), accessible images, new condition and product identifiers. Supply manufacturer-assigned GTIN and MPN where applicable. Set [identifier_exists](https://support.google.com/merchants/answer/6324478?hl=en) to false only after confirming no identifiers were assigned.
- Check Merchant Center diagnostics after the first fetch. Test a purchase in each language and confirm the submitted price and availability.

## Updating the catalog

The feeds read published English products and current, saved [Gemini translations](translations.md). Use **Product management → Translate catalog** after adding or editing products. The next scheduled fetch includes eligible translations. Stale or absent translations are skipped. Gemini copy uses structured title and description with AI attribution. The feed itself never calls Gemini.

Run `node --test tests/*.mjs` with Node 24 for local checks.

## Manual price updates

The backend uses fixed direct currency pairs. An amount already in the target currency passes through without conversion. Each sale unit is rounded to the nearest whole unit, with halves rounded up, before multiplying by the quantity. The database keeps the original price. Orders already created keep their recorded currency and totals.

To change rates, update the complete `MARKET_RATES_JSON` environment variable on the Render service `store-backend` and deploy once. Each value is a quoted decimal multiplier for one unit of the source currency. The initial values below are based on the [NBU snapshot for 1 January 2027](https://bank.gov.ua/NBUStatService/v1/statdirectory/exchange?date=20270101&json). No scheduled process changes them.

```json
{
  "UAH": { "USD": "0.022044397416", "EUR": "0.020816116670", "PLN": "0.092472720547" },
  "USD": { "EUR": "0.944281500509", "PLN": "4.194840022193" },
  "EUR": { "USD": "1.059006238564", "PLN": "4.442361753283" },
  "PLN": { "USD": "0.238388113661", "EUR": "0.225105485671" }
}
```

The storefront, new quotes and all five uncached XML feeds read the same backend prices. After each change run `TEST_SITE_URL=https://www.karpatmaster.com node tests/market-live.mjs` and request a fresh fetch in Merchant Center if it should import the prices before its next scheduled fetch.
