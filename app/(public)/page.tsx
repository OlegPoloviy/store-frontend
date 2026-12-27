import { staticSeo } from "@/lib/i18n/seo";
import { getServerTranslation } from "@/lib/i18n/server";
import { translations, withCategories } from "@/lib/i18n/catalog";
import { HomeShowcase } from "@/components/HomeShowcase";
import { FooterSection } from "@/components/FooterSection";
import { productsApiServer } from "@/lib/api/productApi.server";
import { categoryApiServer } from "@/lib/api/category.api.server";
import { Product } from "@/types/product.type";
import { Category } from "@/types/category.type";

export function generateMetadata() {
  return staticSeo("/", "Carpatians furniture", "Furniture and washbasins from the Carpathians.");
}

export default async function HomePage() {
  let products: Product[] = [];
  let latestProducts: Product[] = [];
  let categories: Category[] = [];

  try {
    [products, latestProducts, categories] = await Promise.all([
      productsApiServer.getAll(),
      productsApiServer.getLatest(10),
      categoryApiServer.getAll(),
    ]);
  } catch (error) {
    console.error("Error fetching data:", error);
  }

  const { locale } = await getServerTranslation();
  const catalog = await translations([...categories, ...withCategories([...products, ...latestProducts])], locale);
  categories = categories.map(item => catalog.translated(item, locale) ?? item);
  products = products.map(item => catalog.product(item, locale));
  latestProducts = latestProducts.map(item => catalog.product(item, locale));

  return (
    <>
      <div className="min-h-screen bg-background text-foreground">
        <HomeShowcase
          categories={categories}
          products={products}
          latestProducts={latestProducts}
        />
        <FooterSection />
      </div>
    </>
  );
}
