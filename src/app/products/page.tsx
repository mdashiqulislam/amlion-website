import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { FloatNav } from "@/components/Nav";
import { ProductCatalog } from "@/components/Products";
import { Sprite } from "@/components/ui";
import { getProductsAndCategories, getSeoMetadata, getSiteConfig } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("/products", {
    title: "Products | AML Consumer Care Ltd",
    description: "Explore our growing portfolio of oral and personal care products through our brands, ZIYA and SYAWO.",
  });
}

export default async function ProductsPage() {
  const [catalog, site] = await Promise.all([getProductsAndCategories(), getSiteConfig()]);

  return (
    <>
      <Sprite />
      <FloatNav />
      <div className="page career">
        <main id="main">
          <ProductCatalog products={catalog.products} categories={catalog.categories} />
        </main>
        <Footer contact={site.contact} tagline={site.footer.tagline} credit={site.footer.credit} />
      </div>
    </>
  );
}
