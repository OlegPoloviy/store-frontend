import { getServerTranslation } from "@/lib/i18n/server";
import { LegalPage, Section, Seller, LinkedText } from "@/components/LegalPage";
import { staticSeo } from "@/lib/i18n/seo";

const title = "Terms of Service — Karpat Master";
const intro = "Welcome to karpatmaster.com. By accessing this website or placing an order with Karpat Master, you agree to be bound by these Terms of Service. Please read them carefully before making a purchase.";

export function generateMetadata() {
  return staticSeo("/terms", title, intro);
}

export default async function Page() {
  const { t } = await getServerTranslation();
  return (
    <LegalPage title={t(title)} intro={t(intro)}>
      <Section heading={t("1. Official Seller Information")}>
        <Seller />
      </Section>
      <Section heading={t("2. Handcrafted & Natural Materials Disclaimer")}>
        <p>{t("Every Karpat Master item is handcrafted from natural solid wood, Carpathian river stone, and welded steel. Because these are natural materials:")}</p>
        <ul>
          <li>{t("Grain patterns, wood color tones, live-edge contours, mineral veins, and minor surface textures may vary slightly from the product photographs displayed on the website.")}</li>
          <li>{t("Such natural variations are inherent characteristics of authentic handcrafted work and are not considered defects or grounds for return, exchange, or refund.")}</li>
        </ul>
      </Section>
      <Section heading={t("3. Orders, Pricing & Technical Errors")}>
        <ul>
          <li>{t("All prices listed on the website exclude import duties, local taxes (VAT/sales tax), and customs brokerage fees applicable in the destination country unless explicitly stated otherwise.")}</li>
          <li>{t("Placing an order constitutes an offer to purchase. We reserve the right to refuse or cancel any order if an item is unavailable, if production constraints arise, or if there is a pricing or typographical error on the website. In the event of cancellation after payment, a full refund will be issued to the original payment method.")}</li>
        </ul>
      </Section>
      <Section heading={t("4. Production Time & Custom Orders")}>
        <ul>
          <li>{t("Standard ready-to-ship items are dispatched according to the timelines stated on our Shipping & Payment page.")}</li>
          <li>{t("Made-to-order and custom-sized products require manufacturing time (typically confirmed prior to or immediately after order placement).")}</li>
          <li>{t("Once production of a custom or made-to-order item has begun, the order cannot be canceled, and the finished item is non-returnable unless it arrives defective or damaged in transit.")}</li>
        </ul>
      </Section>
      <Section heading={t("5. International Shipping & Customs (DDU / DAP)")}>
        <ul>
          <li>{t("International orders are shipped on DDU / DAP (Delivered Duty Unpaid / Delivered at Place) terms.")}</li>
          <li>{t("The customer is solely responsible for all import duties, customs fees, VAT/sales taxes, and clearance charges imposed by the destination country.")}</li>
          <li>{t("If a customer refuses delivery or fails to clear customs (including refusal to pay applicable duties/taxes), any return shipping charges, storage fees, or disposal costs incurred will be deducted from any eligible refund.")}</li>
        </ul>
      </Section>
      <Section heading={t("6. Returns, Refunds & Transit Damage")}>
        <ul>
          <li><LinkedText text={t("Returns and refunds are governed by our {{policy}} (14-day return window for eligible standard items in unused condition; custom/made-to-order items are non-returnable unless defective).")} /></li>
          <li><LinkedText text={t("If an item arrives damaged in transit, the customer must document the damage with photos of both the packaging and the item and contact us promptly at {{email}}.")} /></li>
        </ul>
      </Section>
      <Section heading={t("7. Limitation of Liability")}>
        <p>{t("To the maximum extent permitted by applicable law:")}</p>
        <ul>
          <li>{t("Karpat Master shall not be liable for any indirect, incidental, special, or consequential damages (including, but not limited to, renovation delays, installation/plumber costs, or loss of use).")}</li>
          <li>{t("Our total liability for any claim arising out of or relating to an order or product shall not exceed the actual amount paid by the customer for that specific product.")}</li>
        </ul>
      </Section>
      <Section heading={t("8. Intellectual Property")}>
        <p>{t("All content on karpatmaster.com — including product photographs, designs, descriptions, logos, and branding — is the intellectual property of Karpat Master and may not be copied, reproduced, or used for commercial purposes without prior written permission.")}</p>
      </Section>
      <Section heading={t("9. Updates to These Terms")}>
        <p>{t("We reserve the right to update or modify these Terms of Service at any time. The version published on karpatmaster.com at the time you place your order applies to that transaction.")}</p>
      </Section>
      <Section heading={t("10. Contact")}>
        <p><LinkedText text={t("If you have any questions regarding these Terms of Service, please contact us at {{email}}.")} /></p>
      </Section>
    </LegalPage>
  );
}
