import { productsApiServer } from "@/lib/api/productApi.server";
import { ProductsList } from "@/components/ProductsList";
import { getServerTranslation } from "@/lib/i18n/server";
import { categoryPage, seo } from "@/lib/i18n/seo";
import { translations, withCategories } from "@/lib/i18n/catalog";

type Props = { params: Promise<{ categoryName: string }> };

export async function generateMetadata({ params }: Props) {
  const { t, locale } = await getServerTranslation();
  const { category, paths } = await categoryPage((await params).categoryName);
  return seo(paths, locale, category.seo?.metaTitle ?? category.name + " | " + t("Carpatians furniture"),
    category.seo?.metaDescription || category.subtitle || category.name + " · " + t("Explore a refined selection of furniture pieces shaped around this collection."));
}

export default async function ProductsByCategoryPage({ params }: Props) {
  const { t, locale } = await getServerTranslation();
  const { category, name } = await categoryPage((await params).categoryName);
  const titleCategoryName = category.name.split("/").at(-1)?.trim();
  const items = await productsApiServer.getByCategory(name);
  const catalog = await translations(withCategories(items), locale);
  const products = items.map(item => catalog.product(item, locale));

  return (
    <div className="min-h-screen bg-[#d9d6d1] px-4 py-32 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1760px]">
        <div className="mb-8 rounded-[32px] border border-white/60 bg-[#f7f4ef]/88 px-6 py-8 shadow-[0_24px_80px_rgba(70,61,50,0.1)] backdrop-blur md:px-8">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-stone-500">{t("Category selection")}</p>
          <h1 className="mt-3 text-4xl font-medium tracking-tight text-stone-950 sm:text-5xl">
            {category.seo?.h1 || titleCategoryName || t("Collection")}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-stone-500">{category.subtitle || t("A focused edit of products from this category, styled to match the calmer showcase language across the storefront.")}</p>
        </div>

        <ProductsList products={products} />
      </div>
    </div>
  );
}
