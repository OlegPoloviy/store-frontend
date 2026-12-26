import type { CatalogSeo } from "@/lib/i18n/config";

export interface Category {
  seo?: CatalogSeo;
  id: string;
  name: string;
  subtitle: string;
  categoryImage?: string | null;
}
