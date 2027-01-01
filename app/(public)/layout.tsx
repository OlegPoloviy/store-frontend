import { PublicLayoutShell } from "@/components/PublicLayoutShell";
import { CookieConsent } from "@/components/CookieConsent";

import { headers } from "next/headers";
import { staticSeo } from "@/lib/i18n/seo";

const personalPages = new Map([
  ["/cart", "Cart"], ["/login", "Sign In"], ["/register", "Create Account"],
  ["/products/favorites", "Favorites"], ["/user/profile", "Account"],
]);

export async function generateMetadata() {
  const path = (await headers()).get("x-store-path") ?? "";
  const title = personalPages.get(path);
  if (!title) return {};
  return { ...await staticSeo(path, title, title), robots: { index: false, follow: true } };
}

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <PublicLayoutShell>{children}<CookieConsent /></PublicLayoutShell>;
}
