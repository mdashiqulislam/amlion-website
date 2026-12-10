import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { FloatNav } from "@/components/Nav";
import { ProductCatalog } from "@/components/Products";
import { Sprite } from "@/components/ui";

export const metadata: Metadata = {
  title: "Products | AML Consumer Care Ltd",
  description: "Explore our growing portfolio of oral and personal care products through our brands, ZIYA and SYAWO.",
  openGraph: { title: "Products | AML Consumer Care Ltd", description: "Explore our growing portfolio of oral and personal care products through our brands, ZIYA and SYAWO." },
};

export default function ProductsPage() {
  return (
    <>
      <Sprite />
      <FloatNav />
      <div className="page career">
        <main id="main">
          <ProductCatalog />
        </main>
        <Footer />
      </div>
    </>
  );
}
