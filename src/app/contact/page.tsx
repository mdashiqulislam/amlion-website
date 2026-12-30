import type { Metadata } from "next";
import { Ask } from "@/components/Ask";
import { ContactInfo } from "@/components/Contact";
import { ScrollReveal } from "@/components/Effects";
import { Footer } from "@/components/Footer";
import { FloatNav } from "@/components/Nav";
import { Faq } from "@/components/Shopper";
import { Sprite } from "@/components/ui";
import { getFaqs, getSeoMetadata, getSiteConfig } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("/contact", {
    title: "Contact us | AML Consumer Care Ltd",
    description: "Contact AML Consumer Care Ltd for product information, availability, consumer enquiries and retail or distribution opportunities. Phone, email, office hours and address.",
  });
}

export default async function ContactPage() {
  const [faqs, site] = await Promise.all([getFaqs(), getSiteConfig()]);

  return (
    <>
      <Sprite />
      <FloatNav />
      <div className="page career contact-page">
        <main id="main">
          <Ask asPageHeading contact={site.contact} />
          <ContactInfo contact={site.contact} />
          <Faq faqs={faqs} />
        </main>
        <Footer contact={site.contact} tagline={site.footer.tagline} credit={site.footer.credit} />
      </div>
      <ScrollReveal />
    </>
  );
}
