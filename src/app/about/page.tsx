import type { Metadata } from "next";
import { AboutCta, AboutHero, Belief, LeadingTeam, MissionVision, Overview } from "@/components/About";
import { Footer } from "@/components/Footer";
import { FloatNav } from "@/components/Nav";
import { Sprite } from "@/components/ui";
import { getPageSection, getSeoMetadata, getSiteConfig, getTeamMembers, STATIC_SECTIONS } from "@/lib/cms";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return getSeoMetadata("/about", {
    title: "About | AML Consumer Care Ltd",
    description: "AML Consumer Care Ltd. brings quality, innovative and accessible oral and personal care products to Bangladesh, supported by AmLion Malaysia, our strategic manufacturing partner. Read about our mission, vision and leading team.",
  });
}

export default async function AboutPage() {
  const [overview, mv, belief, team, site] = await Promise.all([
    getPageSection("about", "overview", STATIC_SECTIONS.aboutOverview),
    getPageSection("about", "mission_vision", STATIC_SECTIONS.aboutMissionVision),
    getPageSection("about", "belief", STATIC_SECTIONS.aboutBelief),
    getTeamMembers(),
    getSiteConfig(),
  ]);

  return (
    <>
      <Sprite />
      <FloatNav />
      <div className="page career">
        <main id="main">
          <AboutHero />
          <Overview paragraphs={overview.paragraphs} facts={overview.facts} />
          <MissionVision mission={mv.mission} vision={mv.vision} />
          <Belief belief={belief} />
          <LeadingTeam team={team} />
          <AboutCta />
        </main>
        <Footer contact={site.contact} tagline={site.footer.tagline} credit={site.footer.credit} />
      </div>
    </>
  );
}
