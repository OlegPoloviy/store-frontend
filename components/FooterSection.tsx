import Link from "@/components/StoreLink";
import { getServerTranslation } from "@/lib/i18n/server";

export async function FooterSection() {
  const { t } = await getServerTranslation();
  return (
    <footer className="border-t border-border bg-muted px-5 pt-10 pb-28 text-foreground sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-6">
        <div className="space-y-2">
          <p className="text-xl font-semibold">Karpat Master</p>
          <p lang="en" className="text-sm text-muted-foreground">
            FOP Mykhailo Yevchak · Lviv Oblast, Ukraine
          </p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
          <Link href="/about" className="hover:underline">{t("About Us")}</Link>
          <Link href="/products" className="hover:underline">{t("Products")}</Link>
          <Link href="/categories" className="hover:underline">{t("Categories")}</Link>
        </nav>
      </div>
    </footer>
  );
}
