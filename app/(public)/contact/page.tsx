import { getServerTranslation } from "@/lib/i18n/server";
import { LegalPage, Section, Seller, Email, Phone, WhatsApp } from "@/components/LegalPage";
import { staticSeo } from "@/lib/i18n/seo";
import Link from "@/components/StoreLink";

const title = "Contact Us — Karpat Master";
const intro = "Have a question about product availability, custom dimensions, international shipping, or an existing order? Reach out to us using any of the contact options below — we are happy to help.";

export function generateMetadata() {
  return staticSeo("/contact", title, intro);
}

export default async function Page() {
  const { t } = await getServerTranslation();
  return (
    <LegalPage title={t(title)} intro={t(intro)}>
      <Section heading={t("Direct Contact Details")}>
        <ul>
          <li>{t("Email")}: <Email /></li>
          <li>{t("Phone")} / <WhatsApp />: <Phone /> {t("(text messages / WhatsApp preferred)")}</li>
          <li>Viber: <a href="viber://chat?number=%2B380984100863">+380 98 410 08 63</a></li>
          <li>{t("Website Chat: Use the live chat widget in the bottom corner of our website for quick questions.")}</li>
        </ul>
        <p>{t("Response Time: We typically reply to all emails and messages within 24 hours on business days.")}</p>
      </Section>
      <Section heading={t("Business Hours")}>
        <ul>
          <li>{t("Monday – Saturday: 09:00 – 22:00 (EET / Kyiv Time, UTC+2)")}</li>
          <li>{t("Sunday: Closed")}</li>
        </ul>
        <p>{t("Inquiries received outside of business hours will be processed on the next business day.")}</p>
      </Section>
      <Section heading={t("How We Can Help")}>
        <p>{t("Contact us anytime if you need assistance with:")}</p>
        <ul>
          <li>{t("Ready-to-ship item availability;")}</li>
          <li>{t("Product specifications, dimensions, and materials;")}</li>
          <li>{t("Custom and made-to-order requests (custom sizing, wood/stone selection, finishes);")}</li>
          <li>{t("International shipping estimates and payment details;")}</li>
          <li>{t("Order status and tracking information;")}</li>
          <li><Link href="/returns">{t("Returns, exchanges, or transit damage claims.")}</Link></li>
        </ul>
      </Section>
      <Section heading={t("Official Seller & Workshop Address")}>
        <p>{t("Official sales on karpatmaster.com are operated by:")}</p>
        <Seller showEmail={false} showPhone={false} />
        <p>{t("Please note: This is our production workshop address, not a public showroom. In-person visits or local pickups are available by appointment only.")}</p>
      </Section>
    </LegalPage>
  );
}
