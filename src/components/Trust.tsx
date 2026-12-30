import { TRUST_CARDS, TRUST_FEATURED } from "@/data/consumer";
import type { CertCardDTO, CertFeaturedDTO } from "@/lib/cms";
import Image from "next/image";

const DEFAULT_FEATURED: CertFeaturedDTO = {
  logoUrl: `/certs/${TRUST_FEATURED.logo}.png`,
  w: TRUST_FEATURED.w,
  h: TRUST_FEATURED.h,
  title: TRUST_FEATURED.title,
  text: TRUST_FEATURED.text,
  note: TRUST_FEATURED.note,
};

const DEFAULT_CARDS: CertCardDTO[] = TRUST_CARDS.map((c) => ({
  logoUrl: `/certs/${c.logo}.png`,
  w: c.w,
  h: c.h,
  title: c.title,
  plain: c.plain,
}));

/** Why you can trust AML: certifications explained in plain words. */
export function Trust({
  featured = DEFAULT_FEATURED,
  cards = DEFAULT_CARDS,
}: {
  featured?: CertFeaturedDTO;
  cards?: CertCardDTO[];
}) {
  return (
    <section className="block" id="trust">
      <div className="wrap panel">
        <div className="sec-head reveal">
          <h2 className="h2" style={{ maxWidth: "14em" }}>Checked and certified, <span className="soft">so you don&apos;t have to wonder</span></h2>
          <p className="lede center">Five independent certifications cover how AML products are made, from Halal to quality to safety. Here is what each one means for you.</p>
        </div>

        <div className="featured reveal">
          <div className="logo-box big"><Image src={featured.logoUrl} width={featured.w} height={featured.h} alt={`${featured.title} certification mark`} /></div>
          <div>
            <h3>{featured.title}</h3>
            <p>{featured.text}</p>
          </div>
          <div className="bd-note">
            <b>For families in Bangladesh</b>
            {featured.note}
          </div>
        </div>

        <div className="certs">
          {cards.map((c) => (
            <article key={c.title} className="cert reveal">
              <div className="logo-box"><Image src={c.logoUrl} width={c.w} height={c.h} alt={`${c.title} certification mark`} /></div>
              <div><h3>{c.title}</h3><p>{c.plain}</p></div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
