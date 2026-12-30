import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { CareerHero, CvBand, HiringSteps, Perks } from "@/components/Career";
import { Jobs } from "@/components/Jobs";
import { FloatNav } from "@/components/Nav";
import { Sprite } from "@/components/ui";
import { getJobs, getSeoMetadata, getSiteConfig } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("/career", {
    title: "Careers | AML Consumer Care Ltd",
    description: "Join AML Consumer Care and be part of our journey in bringing trusted consumer brands to households across Bangladesh. Search open roles and apply online.",
  });
}

export default async function CareerPage() {
  const [jobs, site] = await Promise.all([getJobs(), getSiteConfig()]);

  return (
    <>
      <Sprite />
      <FloatNav />
      <div className="page career">
        <main id="main">
          <CareerHero />
          <Perks />
          <Jobs initialJobs={jobs} />
          <HiringSteps />
          <CvBand />
        </main>
        <Footer contact={site.contact} tagline={site.footer.tagline} credit={site.footer.credit} />
      </div>
    </>
  );
}
