import Link from "@/components/StoreLink";
import { getServerTranslation } from "@/lib/i18n/server";
import { FooterSection } from "@/components/FooterSection";

const email = "yevchakmiha@gmail.com";
const phone = "+380 98 410 08 63";

export function Email() {
  return <a href={`mailto:${email}`}>{email}</a>;
}

export function Phone() {
  return <a href="tel:+380984100863">{phone}</a>;
}

export function WhatsApp() {
  return <a href="https://wa.me/380984100863">WhatsApp</a>;
}

export function Viber() {
  return <a href="viber://chat?number=%2B380984100863">Viber</a>;
}

export async function LinkedText({ text }: { text: string }) {
  const { t } = await getServerTranslation();
  const [before, token, after] = text.split(/({{email}}|{{policy}})/);
  return (
    <>
      {before}
      {token === "{{email}}" && <Email />}
      {token === "{{policy}}" && <Link href="/returns">{t("Return & Refund Policy")}</Link>}
      {after}
    </>
  );
}

export async function Seller({ address = "Workshop & Return Address", showEmail = true, showPhone = true }) {
  const { t } = await getServerTranslation();
  return (
    <ul>
      <li><strong>{t("Sole Proprietor (FOP)")}</strong>: Mykhailo Yevchak</li>
      <li><strong>{t("Tax ID (IPN)")}</strong>: 3246404978</li>
      <li><strong>{t(address)}</strong>: 115 Tsentralna St., Yasenytsia, Sambir Raion, Lviv Oblast, 82523, Ukraine</li>
      {showEmail && <li>{t("Email")}: <Email /></li>}
      {showPhone && <li>{t("Phone")} / <WhatsApp /> / <Viber />: <Phone /></li>}
    </ul>
  );
}

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <>
      <main className="mx-auto max-w-6xl px-5 pb-8 pt-40 wrap-anywhere hyphens-auto text-foreground sm:px-8 sm:pt-48">
        <header className="max-w-3xl space-y-6 pb-12">
          <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h1>
          <p className="text-xl leading-8">{intro}</p>
        </header>
        {children}
      </main>
      <FooterSection />
    </>
  );
}

export function Section({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-border py-10 md:grid-cols-[1fr_2fr] md:gap-12 md:py-14">
      <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{heading}</h2>
      <div className="min-w-0 max-w-prose space-y-5 leading-7 wrap-anywhere [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 marker:text-muted-foreground [&_a]:underline [&_a]:underline-offset-4">{children}</div>
    </section>
  );
}
