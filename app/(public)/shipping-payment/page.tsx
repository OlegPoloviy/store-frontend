import { LinkedText, LegalPage, Section } from "@/components/LegalPage";
import { getServerTranslation } from "@/lib/i18n/server";
import { staticSeo } from "@/lib/i18n/seo";

const title = "Shipping & Payment";
const intro = "At Karpat Master, we aim to make our ordering, payment, and international shipping process clear and transparent before you complete your purchase.";

export function generateMetadata() {
  return staticSeo("/shipping-payment", title, intro);
}

export default async function Page() {
  const { t } = await getServerTranslation();
  return (
    <LegalPage title={t(title)} intro={t(intro)}>
      <Section heading={t("Shipping Destinations")}>
        <p>{t("We offer worldwide shipping from our workshop in the Carpathian Mountains, Ukraine. We deliver to European Union countries (including Poland, Germany, France, Italy, and others), the United States, and other international destinations.")}</p>
      </Section>
      <Section heading={t("Shipping Carriers")}>
        <p>{t("Depending on your location, order weight, and dimensions, we ship via trusted international carriers operating from Ukraine, including Nova Global, Ukrposhta, and other reliable international logistics providers.")}</p>
      </Section>
      <Section heading={t("Shipping Costs")}>
        <p>{t("Standard shipping is FREE — the cost of international delivery is already included in the product price displayed on our website, with no hidden delivery fees at checkout.")}</p>
      </Section>
      <Section heading={t("Processing & Delivery Times")}>
        <p>{t("Because many of our pieces are handcrafted, total delivery time consists of two stages:")}</p>
        <h3 className="font-semibold">{t("1. Handling & Production Time (Before Dispatch):")}</h3>
        <ul>
          <li>{t("Ready-to-Ship (In-Stock) Items: 3–5 business days after order confirmation and payment.")}</li>
          <li>{t("Made-to-Order & Custom Items: Estimated 14–21 business days, depending on order complexity, volume, and current workshop workload. We will confirm the exact estimated production timeframe with you before starting work.")}</li>
        </ul>
        <h3 className="font-semibold">{t("2. Estimated Transit Time (After Dispatch):")}</h3>
        <ul>
          <li>{t("European Union: 7–14 business days")}</li>
          <li>{t("United States & Worldwide: 10–21 business days")}</li>
        </ul>
        <p>{t("Please note that transit times are estimates and may vary depending on destination, carrier schedules, and customs processing.")}</p>
      </Section>
      <Section heading={t("Order Tracking")}>
        <p>{t("Once your order has been dispatched, you will receive an email with your tracking number so you can monitor your shipment online until delivery.")}</p>
      </Section>
      <Section heading={t("Heavy-Duty In-House Packaging")}>
        <p>{t("Natural stone and solid wood require extra care during international transport. We pack every order ourselves in our workshop using multi-layer protective materials and reinforced packaging to keep your piece safe in transit — while also helping to keep overall shipping costs down for our customers. All international shipments are properly prepared for long-distance handling.")}</p>
      </Section>
      <Section heading={t("Customs, Duties & Import Taxes")}>
        <p>{t("All international orders are shipped on a DDU/DAP (Delivered Duty Unpaid / Delivered at Place) basis.")}</p>
        <p>{t("Karpat Master covers the cost of shipping from Ukraine, but any import duties, customs fees, VAT/sales taxes, or local clearance charges imposed by the destination country are the sole responsibility of the buyer. We do not collect these fees at checkout and cannot predict their exact amount, as customs policies vary by country. We recommend checking with your local customs office before placing an order.")}</p>
      </Section>
      <Section heading={t("Payment Methods")}>
        <p>{t("International orders require 100% prepayment. Prices and order totals are shown in US dollars (USD). Online payments are currently unavailable. Please contact us to arrange payment.")}</p>
        <p>{t("Cash on delivery (COD) is not available for international shipments.")}</p>
      </Section>
      <Section heading={t("Custom & Made-to-Order Requests")}>
        <p>{t("If an item is out of stock or you would like to request custom dimensions, materials, or finishes, we can craft it to order. Pricing, specifications, and estimated production lead time are agreed upon with you before the order is confirmed and placed into production.")}</p>
      </Section>
      <Section heading={t("Important: Inspection Upon Delivery")}>
        <p>{t("Please carefully inspect the outer packaging and the item inside in the presence of the courier upon delivery.")}</p>
        <p>{t("If you notice any damage caused during transit:")}</p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>{t("Document the damage immediately with the carrier/courier at the time of delivery.")}</li>
          <li>{t("Take clear photos and/or a short video of both the damaged packaging and the product.")}</li>
          <li><LinkedText text={t("Contact us at {{email}} within 24–48 hours of receipt with your order number and the photos so we can assist you with a carrier claim and resolution.")} /></li>
        </ol>
      </Section>
      <Section heading={t("Questions?")}>
        <p><LinkedText text={t("If you have any questions about shipping to your country, custom lead times, or payment, please contact us at {{email}}.")} /></p>
      </Section>
    </LegalPage>
  );
}
