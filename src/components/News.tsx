"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { NEWS } from "@/data/consumer";
import { COVERS, POSTS } from "@/data/news";
import type { NewsCardDTO } from "@/lib/cms";
import { Icon } from "./ui";

const DEFAULT_NEWS: NewsCardDTO[] = NEWS.map((n) => {
  const c = COVERS[n.cover];
  return {
    id: n.id,
    kind: n.kind,
    when: n.when,
    title: n.title,
    summary: n.summary,
    coverSrc: c.src,
    coverAlt: c.alt,
    coverPos: c.pos,
    linked: !n.unlinked && POSTS.some((p) => p.slug === n.id),
  };
});

/** A news or event card. It links to its article when one exists, otherwise it is informational only. */
export function NewsCard({ n }: { n: NewsCardDTO }) {
  return (
    <article className={`nc${n.linked ? " linked" : ""}`}>
      <div className="nc-cover">
        <Image src={n.coverSrc} alt={n.coverAlt} fill sizes="(max-width: 720px) 100vw, 410px" style={{ objectPosition: n.coverPos }} />
      </div>
      <div className="nc-body">
        <div className="nc-meta">
          <span className={`nc-tag ${n.kind === "Event" ? "ev" : ""}`}>{n.kind}</span>
          <span className="nc-when">{n.when}</span>
        </div>
        <div className="nc-content">
          <h3>{n.linked ? <Link href={`/news/${n.id}`} className="nc-link">{n.title}</Link> : n.title}</h3>
          <p>{n.summary}</p>
        </div>
        {n.linked && <span className="nc-more" aria-hidden="true">Read article <i><Icon id="i-arrow" size={14} /></i></span>}
      </div>
    </article>
  );
}

/** A straight horizontal arrow, drawn with the stroke in currentColor. */
function StraightArrow({ dir }: { dir: "left" | "right" }) {
  const d = dir === "right" ? "M5 12h14M13 6l6 6-6 6" : "M19 12H5M11 6l-6 6 6 6";
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

/**
 * News and events overview. Cards sit on one line; three show at a time and the arrows scroll the rest in.
 * Cards link to an article when one exists.
 */
export function News({ items = DEFAULT_NEWS }: { items?: NewsCardDTO[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ atStart: true, atEnd: false });

  // Keep the arrow states in step with the scroll position.
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const update = () => setEdge({
      atStart: el.scrollLeft <= 2,
      atEnd: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2,
    });
    update();
    el.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      el.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  /** Moves the rail by one card plus the gap, so the next card lines up at the edge. */
  function go(dir: 1 | -1) {
    const el = rail.current;
    if (!el || !el.firstElementChild) return;
    const step = (el.firstElementChild as HTMLElement).offsetWidth + 24;
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  }

  return (
    <section className="block" id="news">
      <div className="wrap news-wrap">
        <div className="news-top">
          <div className="sec-head start reveal">
            <h2 className="h2" style={{ maxWidth: "14em" }}>Events and news <span className="soft">from AML</span></h2>
            <p className="lede">Stay updated with the latest news, campaigns and milestones from AML Consumer Care Ltd.</p>
          </div>
          <div className="news-nav">
            <button type="button" className="news-arrow news-arrow-prev" aria-label="Previous news" onClick={() => go(-1)} disabled={edge.atStart}>
              <StraightArrow dir="left" />
            </button>
            <button type="button" className="news-arrow news-arrow-next" aria-label="Next news" onClick={() => go(1)} disabled={edge.atEnd}>
              <StraightArrow dir="right" />
            </button>
          </div>
        </div>

        <div className="nrail" ref={rail}>
          {items.map((n) => <NewsCard key={n.id} n={n} />)}
        </div>
      </div>
    </section>
  );
}
