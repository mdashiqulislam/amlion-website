import type { Metadata } from "next";
import { Ask } from "@/components/Ask";
import { ScrollReveal } from "@/components/Effects";
import { ExportMarket } from "@/components/Export";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { FloatNav, WhatsApp } from "@/components/Nav";
import { News } from "@/components/News";
import { Products } from "@/components/Products";
import { Faq, Why } from "@/components/Shopper";
import { Genuine } from "@/components/Genuine";
import { Plant, Story } from "@/components/Story";
import { Trust } from "@/components/Trust";
import { Sprite } from "@/components/ui";
import {
  getCertifications,
  getExportCountries,
  getFaqs,
  getGenuineChecks,
  getHeroSlides,
  getNewsCards,
  getPageSection,
  getProductsAndCategories,
  getSeoJsonLd,
  getSeoMetadata,
  getSiteConfig,
  STATIC_SECTIONS,
} from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("/", {
    title: "AML Consumer Care Ltd",
    description: "AML Consumer Care Ltd. is a Bangladesh-based consumer care company offering quality oral and personal care products, supported by AmLion Malaysia, our strategic manufacturing partner.",
    ogImage: "/opengraph-image.jpg",
  });
}

/** Shopper journey: who is AML, why trust it, what is it, is it real, why choose it, where to buy. */
export default async function Home() {
  const [slides, certs, catalog, checks, benefitsSec, countries, faqs, news, site, jsonLd] = await Promise.all([
    getHeroSlides(),
    getCertifications(),
    getProductsAndCategories(),
    getGenuineChecks(),
    getPageSection("home", "benefits", STATIC_SECTIONS.homeBenefits),
    getExportCountries(),
    getFaqs(),
    getNewsCards(),
    getSiteConfig(),
    getSeoJsonLd("/"),
  ]);

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <Sprite />
      <div className="page">
        <Hero slides={slides} />
        <FloatNav />
        <Story />
        <Trust featured={certs.featured} cards={certs.cards} />
        <Plant />
        <Products featured={catalog.featured} />
        <Genuine checks={checks} />
        <Why benefits={benefitsSec.items} />
        <ExportMarket countries={countries} hq={site.hq} />
        <Faq faqs={faqs} />
        <Ask contact={site.contact} />
        <News items={news} />
        <Footer contact={site.contact} tagline={site.footer.tagline} credit={site.footer.credit} />
      </div>
      <WhatsApp />
      <ScrollReveal />
    </>
  );
}
