import { getServerTranslation } from "@/lib/i18n/server";
import { LegalPage, Section, Seller, LinkedText, Email } from "@/components/LegalPage";
import { staticSeo } from "@/lib/i18n/seo";

const title = "Return & Refund Policy";
const intro = "At Karpat Master, we want our return, exchange, and refund terms to be clear, fair, and easy to understand before you place an order.";

export function generateMetadata() {
  return staticSeo("/returns", title, intro);
}

export default async function Page() {
  const { t } = await getServerTranslation();
  return (
    <LegalPage title={t(title)} intro={t(intro)}>
      <Section heading={t("14-Day Return Policy (Standard In-Stock Items)")}>
        <p>{t("You may request a return or exchange of a standard, ready-to-ship item within 14 days of receiving your order.")}</p>
        <p>{t("To be eligible for a return, the item must meet the following conditions:")}</p>
        <ul>
          <li>{t("It is unused and in the same condition that you received it;")}</li>
          <li>{t("It has no signs of installation, wear, or damage caused after delivery;")}</li>
          <li>{t("It is complete, with all original parts and accessories included;")}</li>
          <li>{t("It is securely packed in its original (or equivalent protective) packaging to prevent damage during return transit;")}</li>
          <li>{t("You provide proof of purchase (order number or confirmation email).")}</li>
        </ul>
      </Section>
      <Section heading={t("Custom & Made-to-Order Items")}>
        <p>{t("Because handcrafted pieces made to custom dimensions, materials, colors, or specifications are created specifically for you, custom and made-to-order items are non-returnable and non-refundable for change of mind.")}</p>
        <p>{t("However, if a custom or made-to-order item arrives damaged, defective, or does not match the specifications agreed upon in your order confirmation, you are fully eligible for a resolution (repair, replacement, partial refund, or full refund depending on the issue).")}</p>
        <p>{t("Please note: Natural wood and river stone are organic materials. Slight variations in grain, color, veining, and surface texture are natural characteristics of handmade products and are not considered defects.")}</p>
      </Section>
      <Section heading={t("Damaged in Transit or Manufacturing Defects")}>
        <p>{t("Please inspect the outer packaging and the product in the presence of the courier upon delivery.")}</p>
        <p><LinkedText text={t("If your item arrives damaged during transit, defective, or incorrect, please contact us at {{email}} within 24–48 hours of receipt (or as soon as you discover a hidden manufacturing defect) and provide:")} /></p>
        <ul>
          <li>{t("Your order number;")}</li>
          <li>{t("A brief description of the issue;")}</li>
          <li>{t("Clear photos and/or a short video showing the packaging and the defect or damage.")}</li>
        </ul>
        <p>{t("Once reviewed, we will work with you to provide the best solution — whether that is a replacement, repair, or refund — and guide you through the carrier claim process if the damage occurred during shipping.")}</p>
      </Section>
      <Section heading={t("How to Request a Return or Exchange")}>
        <p>{t("Before sending any item back, you must contact us first to request return approval and instructions:")}</p>
        <p>{t("Email")}: <Email /></p>
        <p>{t("After reviewing your request, we will provide the return shipping address and packaging instructions. Please do not send any item back without prior written approval from us, as unauthorized returns cannot be accepted.")}</p>
      </Section>
      <Section heading={t("Return Shipping Costs")}>
        <ul>
          <li>{t("Change of mind / standard returns: If you return a standard item in good condition for personal reasons, you are responsible for all return shipping costs, as well as any export/import customs duties or fees associated with sending the item back to Ukraine.")}</li>
          <li>{t("Defective, damaged, or incorrect items: If the return is due to a manufacturing defect, an error on our part, or a confirmed issue covered by our policy, Karpat Master will cover or reimburse the agreed return shipping cost (or arrange an alternative resolution without requiring you to ship a heavy item back).")}</li>
        </ul>
        <p>{t("Note: Original outbound shipping costs included in the item price may be non-refundable on change-of-mind returns for oversized or heavy items.")}</p>
      </Section>
      <Section heading={t("Refunds")}>
        <p>{t("Once your returned item is received at our workshop in Ukraine, we will inspect its condition and completeness. We will notify you by email once your return has been approved.")}</p>
        <p>{t("Approved refunds are issued within 5–10 business days to the original payment method used at checkout. Please note that it may take additional time for your bank, card issuer, or payment provider to post the refund to your account.")}</p>
      </Section>
      <Section heading={t("Official Seller & Contact Information")}>
        <p>{t("Official sales on karpatmaster.com are operated by:")}</p>
        <Seller address="Address" showPhone={false} />
        <p><LinkedText text={t("If you have any questions about returns, exchanges, or the condition of your order, please contact us at {{email}}.")} /></p>
      </Section>
    </LegalPage>
  );
}
