import { getServerTranslation } from "@/lib/i18n/server";
import { LegalPage, Section, Seller, LinkedText } from "@/components/LegalPage";
import { staticSeo } from "@/lib/i18n/seo";
import { CookieSettings } from "@/components/CookieConsent";

const title = "Privacy Policy — Karpat Master";
const intro = "This Privacy Policy explains how Karpat Master collects, uses, stores, and protects personal data when you visit or place an order on karpatmaster.com.";

export function generateMetadata() {
  return staticSeo("/privacy", title, intro);
}

export default async function Page() {
  const { t } = await getServerTranslation();
  return (
    <LegalPage title={t(title)} intro={t(intro)}>
      <Section heading={t("Official Data Controller & Seller")}>
        <Seller address="Workshop & Return Address (20-OPP)" />
      </Section>
      <Section heading={t("1. Personal Data We Collect")}>
        <p>{t("When you browse the website, use the chat widget, submit an inquiry, or place an order, we may collect:")}</p>
        <ul>
          <li>{t("Contact details: full name (first and last name), email address, phone number / messaging handle;")}</li>
          <li>{t("Shipping & billing details: delivery address, postal code, country, and order reference;")}</li>
          <li>{t("Communication records: messages sent via email, WhatsApp, Viber, or the on-site chat widget;")}</li>
          <li>{t("Technical & usage data: IP address, browser type, device information, referral source, and cookie identifiers.")}</li>
        </ul>
        <p>{t("We do not intentionally collect special categories of personal data (such as racial or ethnic origin, religious beliefs, political opinions, or health data).")}</p>
      </Section>
      <Section heading={t("2. Payment Security (No Card Storage)")}>
        <p>{t("Karpat Master does not store, process, or have access to your full credit/debit card numbers or bank login credentials. All online payments are handled directly by authorized third-party payment processors and gateways (such as Western Bid, Stripe, PayPal, or bank transfer providers) under their respective security standards.")}</p>
      </Section>
      <Section heading={t("3. Purposes & Legal Basis for Processing")}>
        <p>{t("We process personal data to:")}</p>
        <ul>
          <li>{t("Fulfill orders, coordinate manufacturing, and deliver handcrafted goods;")}</li>
          <li>{t("Communicate regarding quotes, custom dimensions, order status, returns, and support requests;")}</li>
          <li>{t("Comply with applicable tax, accounting, and legal obligations;")}</li>
          <li>{t("Maintain website security, prevent fraud, and improve product presentation and marketing (including Google Analytics 4 and Google Ads, where permitted).")}</li>
        </ul>
        <p>{t("For customers in the European Economic Area (EEA) and the UK, processing is based on contract performance, legal obligations, legitimate interests, or your consent (under GDPR).")}</p>
      </Section>
      <Section heading={t("4. Cookies & Analytics")}>
        <p>{t("We use essential cookies for core store functionality and, subject to your consent preferences, analytics and advertising cookies (such as Google Analytics and Google Ads) to measure traffic and improve our catalog. You can manage or withdraw cookie consent through your browser settings or the site's cookie banner.")}</p>
        <CookieSettings />
      </Section>
      <Section heading={t("5. Sharing Data with Third Parties")}>
        <p>{t("We do not sell your personal data. We share only the minimum data strictly necessary with:")}</p>
        <ul>
          <li>{t("International couriers, freight forwarders, and customs brokers to ship your order;")}</li>
          <li>{t("Payment processors and financial institutions to complete transactions and refunds;")}</li>
          <li>{t("Website hosting, IT support, live-chat/messaging providers, and analytics services under confidentiality obligations;")}</li>
          <li>{t("Public authorities when required by law.")}</li>
        </ul>
        <p>{t("International transfers (including from the EEA/UK to Ukraine or other countries) are carried out using appropriate contractual or operational safeguards needed to fulfill your order or support request.")}</p>
      </Section>
      <Section heading={t("6. Data Retention")}>
        <p>{t("We retain order and accounting records for as long as required by applicable tax and bookkeeping laws, and support/inquiry data only as long as necessary to resolve your request or defend legal claims.")}</p>
      </Section>
      <Section heading={t("7. Your Rights")}>
        <p>{t("Depending on your jurisdiction (including GDPR rights in the EU/UK), you have the right to:")}</p>
        <ul>
          <li>{t("Request access to the personal data we hold about you;")}</li>
          <li>{t("Request correction of inaccurate or incomplete data;")}</li>
          <li>{t("Request deletion of your data, subject to statutory tax and accounting retention rules;")}</li>
          <li>{t("Restrict or object to certain processing (including direct marketing);")}</li>
          <li>{t("Withdraw consent where processing relies on consent;")}</li>
          <li>{t("Lodge a complaint with a relevant data protection authority.")}</li>
        </ul>
        <p><LinkedText text={t("To exercise these rights, email {{email}}. We respond to verified requests within a reasonable timeframe (typically within 10 business days, and in any event within statutory GDPR limits).")} /></p>
      </Section>
      <Section heading={t("8. Security & Updates")}>
        <p>{t("We apply reasonable technical and organizational measures to protect data against unauthorized access, loss, or alteration. We may update this Privacy Policy periodically; the current version posted on karpatmaster.com applies from its publication date.")}</p>
      </Section>
    </LegalPage>
  );
}
