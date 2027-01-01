import { Mail, Phone } from "lucide-react";
import Link from "@/components/StoreLink";
import { CookieSettings } from "@/components/CookieConsent";
import { getServerTranslation } from "@/lib/i18n/server";

export async function FooterSection() {
  const { t } = await getServerTranslation();
  const groups = [
    {
      title: t("Shop"),
      links: [
        ["/products", t("Products")],
        ["/categories", t("Categories")],
        ["/about", t("About Us")],
        ["/contact", t("Contact Us")],
      ],
    },
    {
      title: t("Legal information"),
      links: [
        ["/privacy", t("Privacy Policy")],
        ["/terms", t("Terms of Service")],
        ["/returns", t("Return & Refund Policy")],
        ["/shipping-payment", t("Shipping & Payment")],
      ],
    },
  ];

  return (
    <footer className="border-t border-border bg-muted/70 px-5 pt-12 pb-28 text-sm text-muted-foreground sm:px-8 md:pt-16">
      <div className="mx-auto max-w-6xl">
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 pb-10 md:grid-cols-[1.5fr_0.8fr_1fr] md:gap-10">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" className="text-2xl font-semibold tracking-tight text-foreground">Karpat Master</Link>
            <p className="mt-2">115 Tsentralna St., Yasenytsia, Sambir Raion, Lviv Oblast, 82523, Ukraine</p>
            <div className="mt-6 grid justify-items-start gap-3">
              <a href="mailto:yevchakmiha@gmail.com" className="flex items-center gap-3 hover:text-foreground">
                <Mail size={16} aria-hidden /> yevchakmiha@gmail.com
              </a>
              <a href="tel:+380984100863" className="flex items-center gap-3 hover:text-foreground">
                <Phone size={16} aria-hidden /> +380 98 410 08 63
              </a>
            </div>
          </div>
          {groups.map(({ title, links }) => (
            <nav key={title} aria-label={title} className="min-w-0 hyphens-auto wrap-anywhere">
              <h2 className="mb-5 text-xs font-semibold tracking-widest text-foreground uppercase">{title}</h2>
              <ul className="space-y-3">
                {links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="underline-offset-4 transition-colors hover:text-foreground hover:underline">{label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6 text-xs">
          <p>© {new Date().getFullYear()} Karpat Master · FOP Mykhailo Yevchak</p>
          <CookieSettings />
        </div>
      </div>
    </footer>
  );
}
