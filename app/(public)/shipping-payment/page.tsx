import { Email, LegalPage, Section } from "@/components/LegalPage";
import { staticSeo } from "@/lib/i18n/seo";

const title = "Shipping & Payment";
const intro = "At Karpat Master, we aim to make our ordering, payment, and international shipping process clear and transparent before you complete your purchase.";

export function generateMetadata() {
  return staticSeo("/shipping-payment", title, intro);
}

export default function Page() {
  return (
    <LegalPage title={title} intro={intro}>
      <Section heading="Shipping Destinations">
        <p>We offer worldwide shipping from our workshop in the Carpathian Mountains, Ukraine. We deliver to European Union countries (including Poland, Germany, France, Italy, and others), the United States, and other international destinations.</p>
      </Section>
      <Section heading="Shipping Carriers">
        <p>Depending on your location, order weight, and dimensions, we ship via trusted international carriers operating from Ukraine, including Nova Global, Ukrposhta, and other reliable international logistics providers.</p>
      </Section>
      <Section heading="Shipping Costs">
        <p>Standard shipping is <strong>FREE</strong> — the cost of international delivery is already included in the product price displayed on our website, with no hidden delivery fees at checkout.</p>
      </Section>
      <Section heading="Processing & Delivery Times">
        <p>Because many of our pieces are handcrafted, total delivery time consists of two stages:</p>
        <h3 className="font-semibold">1. Handling & Production Time (Before Dispatch):</h3>
        <ul>
          <li>Ready-to-Ship (In-Stock) Items: 3–5 business days after order confirmation and payment.</li>
          <li>Made-to-Order & Custom Items: Estimated 14–21 business days, depending on order complexity, volume, and current workshop workload. We will confirm the exact estimated production timeframe with you before starting work.</li>
        </ul>
        <h3 className="font-semibold">2. Estimated Transit Time (After Dispatch):</h3>
        <ul>
          <li>European Union: 7–14 business days</li>
          <li>United States & Worldwide: 10–21 business days</li>
        </ul>
        <p>Please note that transit times are estimates and may vary depending on destination, carrier schedules, and customs processing.</p>
      </Section>
      <Section heading="Order Tracking">
        <p>Once your order has been dispatched, you will receive an email with your tracking number so you can monitor your shipment online until delivery.</p>
      </Section>
      <Section heading="Heavy-Duty In-House Packaging">
        <p>Natural stone and solid wood require extra care during international transport. We pack every order ourselves in our workshop using multi-layer protective materials and reinforced packaging to keep your piece safe in transit — while also helping to keep overall shipping costs down for our customers. All international shipments are properly prepared for long-distance handling.</p>
      </Section>
      <Section heading="Customs, Duties & Import Taxes">
        <p>All international orders are shipped on a DDU/DAP (Delivered Duty Unpaid / Delivered at Place) basis.</p>
        <p>Karpat Master covers the cost of shipping from Ukraine, but any import duties, customs fees, VAT/sales taxes, or local clearance charges imposed by the destination country are the sole responsibility of the buyer. We do not collect these fees at checkout and cannot predict their exact amount, as customs policies vary by country. We recommend checking with your local customs office before placing an order.</p>
      </Section>
      <Section heading="Payment Methods">
        <p>We accept 100% prepayment for all international orders. Available payment options — including major credit and debit cards (such as Visa and Mastercard) and other supported online payment methods — are securely processed at checkout through certified payment providers. The final payment currency (EUR, PLN, USD, etc.) is clearly displayed before you confirm your purchase.</p>
        <p>Cash on delivery (COD) is not available for international shipments.</p>
      </Section>
      <Section heading="Custom & Made-to-Order Requests">
        <p>If an item is out of stock or you would like to request custom dimensions, materials, or finishes, we can craft it to order. Pricing, specifications, and estimated production lead time are agreed upon with you before the order is confirmed and placed into production.</p>
      </Section>
      <Section heading="Important: Inspection Upon Delivery">
        <p>Please carefully inspect the outer packaging and the item inside in the presence of the courier upon delivery.</p>
        <p>If you notice any damage caused during transit:</p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>Document the damage immediately with the carrier/courier at the time of delivery.</li>
          <li>Take clear photos and/or a short video of both the damaged packaging and the product.</li>
          <li>Contact us at <Email /> within 24–48 hours of receipt with your order number and the photos so we can assist you with a carrier claim and resolution.</li>
        </ol>
      </Section>
      <Section heading="Questions?">
        <p>If you have any questions about shipping to your country, custom lead times, or payment, please contact us at <Email />.</p>
      </Section>
    </LegalPage>
  );
}
