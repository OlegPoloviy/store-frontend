import { PublicLayoutShell } from "@/components/PublicLayoutShell";
import { CookieConsent } from "@/components/CookieConsent";

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return <PublicLayoutShell>{children}<CookieConsent /></PublicLayoutShell>;
}
