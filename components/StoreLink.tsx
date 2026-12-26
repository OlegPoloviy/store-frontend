"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { localizePath } from "@/lib/i18n/config";

export default function StoreLink({ href, ...props }: React.ComponentProps<typeof Link>) {
  const { i18n } = useTranslation();
  return <Link {...props} href={typeof href === "string" ? localizePath(href, i18n.language) : href} />;
}
