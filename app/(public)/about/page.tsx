import { getServerTranslation } from "@/lib/i18n/server";
import Image from "next/image";
import Link from "@/components/StoreLink";
import { FooterSection } from "@/components/FooterSection";
import { staticSeo } from "@/lib/i18n/seo";

const title = "About Karpat Master — Handcrafted Wood & Natural Stone";
const introduction = "Karpat Master is a Ukrainian workshop specializing in handcrafted furniture, bathroom fixtures, and interior decor made from solid natural wood and Carpathian river stone.";

export function generateMetadata() {
  return staticSeo("/about", title, introduction);
}

const collections = [
  "Bathroom Vanities (solid wood vanity units)",
  "Wooden Bathtubs",
  "Wooden Vessel Sinks",
  "Natural Stone Sinks",
  "Stone Liquid Soap Dispensers",
  "Stone Desk Clocks",
  "Stone Knife Blocks & Sets",
  "Dining & Commercial Tables with Stone Bases",
  "Wooden Manicure Tables",
  "TV Stands & Media Consoles",
  "Wall Shelves",
  "Computer & Work Desks",
  "Bar Furniture",
  "Other Bespoke Wood & Stone Creations",
];

function Section({ heading, children }: { heading: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 border-t border-border py-10 md:grid-cols-[1fr_2fr] md:gap-12 md:py-14">
      <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{heading}</h2>
      <div className="max-w-prose space-y-5 leading-7">{children}</div>
    </section>
  );
}

export default async function AboutPage() {
  const { t } = await getServerTranslation();
  return (
    <>
      <main className="mx-auto max-w-6xl px-5 pb-8 pt-40 text-foreground sm:px-8 sm:pt-48">
        <div className="grid items-center gap-8 pb-12 lg:grid-cols-[3fr_2fr] lg:gap-16">
          <div className="space-y-6">
            <h1 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl sm:leading-[1.1]">
              {t(title)}
            </h1>
            <p className="text-xl leading-8">{t(introduction)}</p>
            <p className="leading-7 text-muted-foreground">{t("In our catalog, you will find both ready-to-order pieces and made-to-order designs that can be tailored to your exact specifications. We work with genuine raw materials, focusing on natural texture, meticulous finishing, and everyday durability.")}</p>
          </div>
          <div className="relative aspect-[3/2] overflow-hidden rounded-2xl lg:aspect-square">
            <Image src="/images/sink.jpg" alt={t("Karpat Master sink")} fill priority sizes="(min-width: 1024px) 420px, 100vw" className="object-cover" />
          </div>
        </div>
        <Section heading={t("What We Craft")}>
          <p>{t("Our main product collections include:")}</p>
          <ul className="list-disc space-y-2 pl-5 marker:text-muted-foreground">
            {collections.map(collection => <li key={collection}>{t(collection)}</li>)}
          </ul>
          <p>{t("Because we work exclusively with natural materials, the shade, grain, veining, and surface pattern of every stone and wood slab are truly unique. This guarantees that no two finished pieces are ever identical.")}</p>
          <Link className="inline-block font-medium underline underline-offset-4" href="/products">{t("Browse the catalog")}</Link>
        </Section>
        <Section heading={t("In-House Workshop & Worldwide Delivery")}>
          <p>{t("Every Karpat Master piece is crafted in our own workshop in the Carpathian Mountains. We personally oversee every stage of production — from carefully selecting raw timber and natural stone to carving, sanding, assembly, and final quality inspection.")}</p>
          <p>{t("To protect the wood and highlight its natural character, we finish our pieces with high-quality oils, waxes, and moisture-resistant coatings tailored to each item’s intended use. Before packing and shipping, we can send photos of your finished piece for your review. Every order is carefully packed for safe international delivery across Europe and the United States.")}</p>
        </Section>
        <Section heading={t("Made-to-Order & Custom Pieces")}>
          <p>{t("In addition to our standard catalog models, we accept custom orders tailored to your space and preferences. Before we begin crafting a custom piece, we confirm all key details with you: dimensions, materials, configuration, pricing, and estimated production lead time. Specific terms depend on the design complexity and selected specifications.")}</p>
        </Section>
        <Section heading={t("Official Seller Information")}>
          <p>{t("Official sales on karpatmaster.com are operated by:")}</p>
          <dl className="divide-y divide-border">
            {[
              [t("Sole Proprietor (FOP)"), "Mykhailo Yevchak"],
              [t("Tax ID (IPN)"), "3246404978"],
              [t("Location"), "115 Tsentralna St., Yasenytsia, Sambir Raion, Lviv Oblast, 82523, Ukraine"],
            ].map(([label, value]) => (
              <div key={label} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            ))}
          </dl>
          <p>{t("We operate in full compliance with the laws of Ukraine.")}</p>
        </Section>
      </main>
      <FooterSection />
    </>
  );
}
