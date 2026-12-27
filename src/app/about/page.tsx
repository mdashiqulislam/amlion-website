import type { Metadata } from "next";
import { AboutCta, AboutHero, Belief, LeadingTeam, MissionVision, Overview } from "@/components/About";
import { Footer } from "@/components/Footer";
import { FloatNav } from "@/components/Nav";
import { Sprite } from "@/components/ui";

export const metadata: Metadata = {
  title: "About | AML Consumer Care Ltd",
  description: "AML Consumer Care Ltd. brings quality, innovative and accessible oral and personal care products to Bangladesh, supported by AmLion Malaysia, our strategic manufacturing partner. Read about our mission, vision and leading team.",
  openGraph: { title: "About | AML Consumer Care Ltd", description: "AML Consumer Care Ltd. brings quality, innovative and accessible oral and personal care products to Bangladesh, supported by AmLion Malaysia, our strategic manufacturing partner. Read about our mission, vision and leading team." },
};

export default function AboutPage() {
  return (
    <>
      <Sprite />
      <FloatNav />
      <div className="page career">
        <main id="main">
          <AboutHero />
          <Overview />
          <MissionVision />
          <Belief />
          <LeadingTeam />
          <AboutCta />
        </main>
        <Footer />
      </div>
    </>
  );
}
