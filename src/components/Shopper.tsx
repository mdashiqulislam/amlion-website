import { BENEFITS, FAQS } from "@/data/consumer";

type BenefitItem = { title: string; text: string; color: string; ink: string };
type FaqItem = { q: string; a: string };

/** Why choose AML: four reasons a shopper can repeat. */
export function Why({ benefits = BENEFITS as unknown as BenefitItem[] }: { benefits?: BenefitItem[] }) {
  return (
    <section className="block" id="why">
      <div className="wrap">
        <div className="sec-head reveal">
          <h2 className="h2" style={{ maxWidth: "14em" }}>Four reasons to pick it <span className="soft">off the shelf</span></h2>
        </div>
        <div className="why">
          {benefits.map((b, i) => (
            <article key={b.title} className="why-card reveal" style={{ background: b.color, color: b.ink }}>
              <span className="why-n">{i + 1}</span>
              <h3>{b.title}</h3>
              <p>{b.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** FAQ: native details elements, so it works without JavaScript. */
export function Faq({ faqs = FAQS as unknown as FaqItem[] }: { faqs?: FaqItem[] }) {
  return (
    <section className="block" id="faq">
      <div className="wrap faq-wrap">
        <div className="sec-head reveal">
          <h2 className="h2">Before you buy</h2>
        </div>
        <div className="faq">
          {faqs.map((f) => (
            <details key={f.q} className="faq-item reveal">
              <summary>{f.q}<span className="plus" aria-hidden="true" /></summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
