import Image from "next/image";
import Link from "next/link";
import { BELIEF, MISSION, OVERVIEW, TEAM, VISION } from "@/data/about";
import type { Person } from "@/data/about";
import { Icon, Roll } from "./ui";

export function AboutHero() {
  return (
    <section aria-labelledby="about-h1">
      <div className="wrap career-hero about-hero">
        <div className="copy">
          <h1 id="about-h1">Built on Smiles. <span>Grown With Care.</span></h1>
          <p className="career-lede">Supported by AMLION Group Malaysia, AML Consumer Care Ltd. brings over 32 years of global oral and personal care expertise to Bangladesh, with <strong>HALAL-certified</strong> quality you can trust.</p>
        </div>
        <div className="career-photos" aria-hidden="true">
          <figure className="cp a"><Image src="/factory/packing.webp" alt="" fill priority quality={90} sizes="(max-width: 900px) 70vw, 400px" /></figure>
          <figure className="cp b"><Image src="/factory/filling-line.webp" alt="" fill priority quality={90} sizes="(max-width: 900px) 70vw, 400px" /></figure>
        </div>
      </div>
    </section>
  );
}

/** Brief description of AML Consumer Care. */
export function Overview({
  paragraphs = [
    "AML Consumer Care is dedicated to bringing quality, innovative and accessible oral and personal care products to Bangladesh.",
    "Our strategic manufacturing partner, AmLion Malaysia, supports us with over 32 years of expertise, established R&D capabilities and internationally recognised manufacturing standards.",
  ],
  facts = OVERVIEW.facts as unknown as { value: string; label: string }[],
}: {
  paragraphs?: string[];
  facts?: { value: string; label: string }[];
}) {
  return (
    <section className="block" id="who" aria-labelledby="who-h">
      <div className="wrap ab-who">
        <div>
          <h2 className="h2" id="who-h">Who we <span className="soft">are</span></h2>
          {paragraphs.map((p, i) => <p key={i} className="ab-p">{p}</p>)}
        </div>
        <ul className="ab-facts">
          {facts.map((f) => (
            <li key={f.value}><b>{f.value}</b><span>{f.label}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function MissionVision({ mission = MISSION, vision = VISION }: { mission?: string; vision?: string }) {
  return (
    <section className="block" id="mission" aria-label="Mission and vision">
      <div className="wrap ab-mv">
        <article className="mv mission">
          <h2>Our Mission</h2>
          <p>{mission}</p>
        </article>
        <article className="mv vision">
          <h2>Our Vision</h2>
          <p>{vision}</p>
        </article>
      </div>
    </section>
  );
}

export function Belief({
  belief = BELIEF as unknown as { line: string; text: string; points: { title: string; text: string }[] },
}: {
  belief?: { line: string; text: string; points: { title: string; text: string }[] };
}) {
  return (
    <section className="block" id="belief" aria-labelledby="belief-h">
      <div className="wrap ab-belief">
        <span className="label">We believe in</span>
        <h2 id="belief-h">{belief.line}</h2>
        <p>{belief.text}</p>
        <ul>
          {belief.points.map((p) => (
            <li key={p.title}><h3>{p.title}</h3><span>{p.text}</span></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Initials() {
  return (
    <svg viewBox="0 0 80 100" aria-hidden="true" className="avatar">
      <circle cx="40" cy="38" r="15" fill="currentColor" />
      <path d="M10 100c0-20 13-32 30-32s30 12 30 32z" fill="currentColor" />
    </svg>
  );
}

function PeopleGrid({ people, id, title, lede, cols = 3, tiered = false }: { people: Person[]; id: string; title: React.ReactNode; lede: string; cols?: 2 | 3 | 4; tiered?: boolean }) {
  return (
    <section className="block" id={id} aria-labelledby={`${id}-h`}>
      <div className="wrap">
        <div className="sec-head">
          <h2 className="h2" id={`${id}-h`}>{title}</h2>
          <p className="lede center">{lede}</p>
        </div>
        <ul className={`people ${tiered ? "tiered" : `cols-${cols}`}`}>
          {people.map((p, i) => (
            <li key={`${p.name}-${i}`} className="person">
              <div className={`person-photo${p.photo ? "" : " empty"}`}>
                {p.photo ? <Image src={p.photo} alt={`${p.name}, ${p.role}`} fill quality={90} sizes="(max-width: 900px) 50vw, 400px" /> : <Initials />}
              </div>
              <h3>{p.name}</h3>
              <p>{p.role}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function LeadingTeam({ team = TEAM }: { team?: Person[] }) {
  return <PeopleGrid id="team" tiered people={team} title={<>Our leading <span className="soft">team</span></>} lede="The people who run AML day to day." />;
}

export function AboutCta() {
  return (
    <section className="block" aria-labelledby="ab-cta-h">
      <div className="wrap cv-band">
        <div>
          <h2 className="h2" id="ab-cta-h">Want to be part of the team?</h2>
          <p>See the open roles at AML Consumer Care Ltd and apply online.</p>
        </div>
        <Link className="btn btn-dark" href="/career#roles"><Roll>See open roles</Roll><span className="arrow"><Icon id="i-arrow" /></span></Link>
      </div>
    </section>
  );
}
