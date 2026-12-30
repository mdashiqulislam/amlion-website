import type { Metadata } from "next";
import { BELIEF, MISSION, OVERVIEW, TEAM, VISION } from "@/data/about";
import type { Person } from "@/data/about";
import { APPLY_REQUIREMENTS, BENEFIT_ITEMS, JOBS, PERKS, STEPS } from "@/data/careers";
import type { Job } from "@/data/careers";
import { BENEFITS, CATEGORIES, FAQS, GENUINE_CHECKS, NEWS, PRODUCTS, TRUST_CARDS, TRUST_FEATURED } from "@/data/consumer";
import type { GenuineCheck, Product, TrustCard } from "@/data/consumer";
import { CONTACT, COUNTRIES, HQ, NAV_LINKS } from "@/data/content";
import type { Country } from "@/data/content";
import { COVERS, POSTS } from "@/data/news";
import type { Block } from "@/data/news";
import { prisma } from "./prisma";

// ============================================================================
// Public-facing DTOs (exact match to existing component shapes)
// ============================================================================

export type HeroSlideDTO = {
  id: number;
  image: string;
  alt: string;
  bg: string;
  copy: boolean;
  headline?: string;
  subheadline?: string;
  ctaLabel?: string;
  ctaHref?: string;
  cap?: { brand: string; title: string; line: string };
};

export type ProductDTO = Omit<Product, "image" | "category" | "brand"> & {
  category: string;
  brand: string;
  image: string; // full path e.g. /products/xxx.webp or /uploads/...
  isFeatured: boolean;
};

export type NewsCardDTO = {
  id: string;
  kind: "News" | "Event";
  when: string;
  title: string;
  summary: string;
  coverSrc: string;
  coverAlt: string;
  coverPos: string;
  linked: boolean;
};

export type NewsArticleDTO = NewsCardDTO & {
  author?: string;
  tags: string[];
  body: Block[];
};

export type JobDTO = Omit<Job, "dept" | "type"> & {
  dbId?: number;
  dept: string;
  type: string;
};

export type SiteContactDTO = {
  phone: string;
  email: string;
  hours: string;
  entities: string[];
  address: string[];
};

export type SiteConfigDTO = {
  contact: SiteContactDTO;
  navLinks: { href: string; label: string }[];
  hq: { lat: number; lon: number };
  footer: { tagline: string; credit: string };
  whatsapp: { href: string; label: string };
};

export type CertFeaturedDTO = {
  logoUrl: string;
  w: number;
  h: number;
  title: string;
  text: string;
  note: string;
};

export type CertCardDTO = Omit<TrustCard, "logo"> & { logoUrl: string };

// ============================================================================
// Default static fallbacks (used if DB is unreachable during build or unseeded)
// ============================================================================

const DEFAULT_HERO_SLIDES: HeroSlideDTO[] = [
  {
    id: 1,
    image: "/hero/banner-main-hd.webp",
    bg: "#0B4A1C",
    copy: true,
    headline: "Malaysian Expertise.\nTrusted Care\nfor Bangladesh.",
    subheadline: "Supported by AmLion Malaysia, our strategic manufacturing partner, AML brings quality, innovation and trusted everyday care to families across Bangladesh.",
    ctaLabel: "Explore Products",
    ctaHref: "#products",
    alt: "The full ZIYA and SYAWO range, from body mists and body washes to petroleum jelly, olive oil, toothpaste and oral spray, lined up on a green ledge among falling leaves",
  },
  { id: 2, image: "/hero/banner-1-hd.webp", bg: "#7C84A8", copy: false, cap: { brand: "ZIYA · Toothpaste", title: "Whitening+ Advanced", line: "For a brighter, whiter smile." }, alt: "ZIYA Whitening+ Advanced toothpaste: a brighter, whiter smile. Halal certified, made in Malaysia" },
  { id: 3, image: "/hero/banner-2-hd.webp", bg: "#CBA09C", copy: false, cap: { brand: "ZIYA · Toothpaste", title: "Sensitive+ Care", line: "Gentle care for sensitive teeth." }, alt: "ZIYA Sensitive+ Care toothpaste: perfect care for sensitive teeth. Halal certified, made in Malaysia" },
  { id: 4, image: "/hero/banner-3-hd.webp", bg: "#CDE3E7", copy: false, cap: { brand: "ZIYA · Toothpaste", title: "Everyday family care", line: "Enamel Repair, Radiant Fresh and Natural Clean." }, alt: "ZIYA regular toothpaste for everyday family care, in Enamel Repair, Radiant Fresh and Natural Clean. Halal certified, made in Malaysia" },
  { id: 5, image: "/hero/banner-4-hd.webp", bg: "#DCE0D5", copy: false, cap: { brand: "ZIYA · Oral spray", title: "ZIYA Oral Spray", line: "Cooling Menthol, Honey Fresh and Kids." }, alt: "ZIYA Oral Spray in Cooling Menthol, Honey Fresh and Kids: a fresh feeling for your mouth. Halal certified, made in Malaysia" },
  { id: 6, image: "/hero/banner-5-hd.webp", bg: "#E2D1BC", copy: false, cap: { brand: "ZIYA · Olive oil", title: "Premium Spanish Olive Oil", line: "Softness for face, body and hair." }, alt: "ZIYA Premium Spanish Olive Oil for face, body and hair: softness in every drop. Halal certified, made in Malaysia" },
  { id: 7, image: "/hero/banner-6-hd.webp", bg: "#E8DDD5", copy: false, cap: { brand: "SYAWO · Body wash", title: "SYAWO Body Wash", line: "Cleanse. Nourish. Refresh." }, alt: "SYAWO Body Wash in four Korean-inspired scents: cleanse, nourish, refresh. Halal certified, made in Malaysia" },
  { id: 8, image: "/hero/banner-7-hd.webp", bg: "#E3C8B6", copy: false, cap: { brand: "SYAWO · Body mist", title: "SYAWO Body Mist", line: "New vibes, different personality." }, alt: "SYAWO Body Mist in four scents: new vibes, different personality. Halal certified, made in Malaysia" },
];

const FEATURED_SLUGS = new Set([
  "ziya-advanced-whitening-toothpaste",
  "ziya-sensitive-care-toothpaste",
  "ziya-cooling-menthol-oral-spray",
  "syawo-body-wash-rich-moisturizing",
  "ziya-intensive-care-olive-oil",
  "syawo-body-mist-sensual",
  "ziya-original-petroleum-jelly",
  "ziya-enamel-repair-toothpaste",
]);

function asStringArray(val: unknown): string[] {
  return Array.isArray(val) ? val.filter((x): x is string => typeof x === "string") : [];
}

// ============================================================================
// Loaders
// ============================================================================

export async function getSiteConfig(): Promise<SiteConfigDTO> {
  const fallback: SiteConfigDTO = {
    contact: CONTACT,
    navLinks: NAV_LINKS.map((l) => ({ href: l.href, label: l.label })),
    hq: HQ,
    footer: {
      tagline: "AML Consumer Care – supported by AmLion Malaysia as its strategic manufacturing partner",
      credit: "Design & Developed by Opseek agency",
    },
    whatsapp: { href: "/contact", label: "Ask us" },
  };
  try {
    const rows = await prisma.siteSetting.findMany();
    if (!rows.length) return fallback;
    const map = new Map(rows.map((r) => [r.key, r.value]));
    return {
      contact: (map.get("contact") as SiteContactDTO) ?? fallback.contact,
      navLinks: (map.get("nav_links") as { href: string; label: string }[]) ?? fallback.navLinks,
      hq: (map.get("hq") as { lat: number; lon: number }) ?? fallback.hq,
      footer: (map.get("footer") as { tagline: string; credit: string }) ?? fallback.footer,
      whatsapp: (map.get("whatsapp") as { href: string; label: string }) ?? fallback.whatsapp,
    };
  } catch {
    return fallback;
  }
}

export async function getHeroSlides(): Promise<HeroSlideDTO[]> {
  try {
    const rows = await prisma.heroSlide.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    if (!rows.length) return DEFAULT_HERO_SLIDES;
    return rows.map((r) => ({
      id: r.id,
      image: r.imageUrl,
      alt: r.alt,
      bg: r.bgColor,
      copy: r.isMainCopy,
      headline: r.headline ?? undefined,
      subheadline: r.subheadline ?? undefined,
      ctaLabel: r.ctaLabel ?? undefined,
      ctaHref: r.ctaHref ?? undefined,
      cap:
        !r.isMainCopy && r.mobileBrand && r.mobileTitle && r.mobileLine
          ? { brand: r.mobileBrand, title: r.mobileTitle, line: r.mobileLine }
          : undefined,
    }));
  } catch {
    return DEFAULT_HERO_SLIDES;
  }
}

export async function getProductsAndCategories(): Promise<{
  categories: string[];
  products: ProductDTO[];
  featured: ProductDTO[];
}> {
  const fallbackProducts: ProductDTO[] = PRODUCTS.map((p) => ({
    ...p,
    image: `/products/${p.image}.webp`,
    isFeatured: FEATURED_SLUGS.has(p.id),
  }));
  const fallback = {
    categories: [...CATEGORIES],
    products: fallbackProducts,
    featured: fallbackProducts.filter((p) => p.isFeatured),
  };
  try {
    const [cats, prods] = await Promise.all([
      prisma.productCategory.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" } }),
      prisma.product.findMany({
        where: { isActive: true },
        include: { category: true },
        orderBy: { sortOrder: "asc" },
      }),
    ]);
    if (!prods.length) return fallback;
    const mapped: ProductDTO[] = prods.map((p) => ({
      id: p.slug,
      name: p.name,
      category: p.category.name,
      brand: p.brand,
      variant: p.variant,
      size: p.size,
      image: p.imageUrl,
      details: asStringArray(p.details),
      isFeatured: p.isFeatured,
    }));
    const featured = mapped.filter((p) => p.isFeatured);
    return {
      categories: cats.length ? cats.map((c) => c.name) : [...CATEGORIES],
      products: mapped,
      featured: featured.length ? featured : mapped.slice(0, 8),
    };
  } catch {
    return fallback;
  }
}

export async function getNewsCards(): Promise<NewsCardDTO[]> {
  const fallback: NewsCardDTO[] = NEWS.map((n) => {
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
  try {
    const rows = await prisma.newsPost.findMany({
      where: { status: "published" },
      orderBy: { sortOrder: "asc" },
    });
    if (!rows.length) return fallback;
    return rows.map((r) => {
      const blocks = Array.isArray(r.bodyBlocks) ? (r.bodyBlocks as Block[]) : [];
      return {
        id: r.slug,
        kind: r.kind === "Event" ? "Event" : "News",
        when: r.whenLabel,
        title: r.title,
        summary: r.summary,
        coverSrc: r.coverImage,
        coverAlt: r.coverAlt,
        coverPos: r.coverPos,
        linked: r.isLinked && blocks.length > 0,
      };
    });
  } catch {
    return fallback;
  }
}

export async function getNewsArticle(slug: string): Promise<{
  article: NewsArticleDTO;
  more: NewsCardDTO[];
} | null> {
  try {
    const row = await prisma.newsPost.findFirst({
      where: { slug, status: "published" },
    });
    if (row) {
      const all = await getNewsCards();
      const blocks = Array.isArray(row.bodyBlocks) ? (row.bodyBlocks as unknown as Block[]) : [];
      if (!blocks.length) return null;
      return {
        article: {
          id: row.slug,
          kind: row.kind === "Event" ? "Event" : "News",
          when: row.whenLabel,
          title: row.title,
          summary: row.summary,
          coverSrc: row.coverImage,
          coverAlt: row.coverAlt,
          coverPos: row.coverPos,
          linked: true,
          author: row.author ?? undefined,
          tags: asStringArray(row.tags),
          body: blocks,
        },
        more: all.filter((n) => n.id !== row.slug),
      };
    }
  } catch {
    // fall through to static fallback
  }

  const post = POSTS.find((p) => p.slug === slug);
  const item = NEWS.find((n) => n.id === slug);
  if (!post || !item) return null;
  const cover = COVERS[item.cover];
  const all = await getNewsCards();
  return {
    article: {
      id: item.id,
      kind: item.kind,
      when: item.when,
      title: item.title,
      summary: item.summary,
      coverSrc: cover.src,
      coverAlt: cover.alt,
      coverPos: cover.pos,
      linked: true,
      author: post.author,
      tags: post.tags ?? [],
      body: post.body,
    },
    more: all.filter((n) => n.id !== item.id),
  };
}

export async function getJobs(): Promise<JobDTO[]> {
  try {
    const rows = await prisma.job.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    if (!rows.length) {
      // Check if table was seeded with 0 active roles vs totally empty
      const total = await prisma.job.count();
      if (total > 0) return [];
      return JOBS.map((j) => ({ ...j }));
    }
    return rows.map((r) => ({
      dbId: r.id,
      slug: r.slug,
      title: r.title,
      dept: r.department,
      location: r.location,
      type: r.employmentType,
      mode: r.workMode,
      experience: r.experience,
      salary: r.salary ?? undefined,
      education: r.education,
      posted: r.postedLabel,
      deadline: r.deadline,
      summary: r.summary,
      about: r.about,
      does: asStringArray(r.responsibilities),
      needs: asStringArray(r.requirements),
    }));
  } catch {
    return JOBS.map((j) => ({ ...j }));
  }
}

export async function getJobBySlug(slug: string): Promise<JobDTO | null> {
  const all = await getJobs();
  return all.find((j) => j.slug === slug) ?? null;
}

export async function getTeamMembers(): Promise<Person[]> {
  try {
    const rows = await prisma.teamMember.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    if (!rows.length) return TEAM;
    return rows.map((r) => ({ name: r.name, role: r.role, photo: r.photoUrl ?? undefined }));
  } catch {
    return TEAM;
  }
}

export async function getCertifications(): Promise<{
  featured: CertFeaturedDTO;
  cards: CertCardDTO[];
}> {
  const fallback = {
    featured: {
      logoUrl: `/certs/${TRUST_FEATURED.logo}.png`,
      w: TRUST_FEATURED.w,
      h: TRUST_FEATURED.h,
      title: TRUST_FEATURED.title,
      text: TRUST_FEATURED.text,
      note: TRUST_FEATURED.note,
    },
    cards: TRUST_CARDS.map((c) => ({
      logoUrl: `/certs/${c.logo}.png`,
      w: c.w,
      h: c.h,
      title: c.title,
      plain: c.plain,
    })),
  };
  try {
    const rows = await prisma.certification.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    if (!rows.length) return fallback;
    const feat = rows.find((r) => r.isFeatured) ?? rows[0];
    const others = rows.filter((r) => r.id !== feat.id);
    return {
      featured: {
        logoUrl: feat.logoUrl,
        w: feat.width,
        h: feat.height,
        title: feat.title,
        text: feat.plainText,
        note: feat.note ?? fallback.featured.note,
      },
      cards: others.map((c) => ({
        logoUrl: c.logoUrl,
        w: c.width,
        h: c.height,
        title: c.title,
        plain: c.plainText,
      })),
    };
  } catch {
    return fallback;
  }
}

export async function getGenuineChecks(): Promise<GenuineCheck[]> {
  try {
    const rows = await prisma.genuineCheck.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    if (!rows.length) return GENUINE_CHECKS;
    return rows.map((r) => ({
      title: r.title,
      text: r.text,
      spot:
        r.spotX !== null && r.spotY !== null && r.spotZoom !== null
          ? { x: r.spotX, y: r.spotY, zoom: r.spotZoom }
          : undefined,
    }));
  } catch {
    return GENUINE_CHECKS;
  }
}

export async function getFaqs(): Promise<{ q: string; a: string }[]> {
  try {
    const rows = await prisma.faq.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    if (!rows.length) return FAQS.map((f) => ({ q: f.q, a: f.a }));
    return rows.map((r) => ({ q: r.question, a: r.answer }));
  } catch {
    return FAQS.map((f) => ({ q: f.q, a: f.a }));
  }
}

export async function getExportCountries(): Promise<Country[]> {
  try {
    const rows = await prisma.exportCountry.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
    });
    if (!rows.length) return COUNTRIES;
    return rows.map((r) => ({ name: r.name, code: r.isoCode, lat: r.lat, lon: r.lon }));
  } catch {
    return COUNTRIES;
  }
}

export async function getPageSection<T>(pageSlug: string, sectionKey: string, fallback: T): Promise<T> {
  try {
    const row = await prisma.pageSection.findUnique({
      where: { pageSlug_sectionKey: { pageSlug, sectionKey } },
    });
    if (!row || !row.content) return fallback;
    return row.content as T;
  } catch {
    return fallback;
  }
}

export async function getSeoMetadata(
  routePath: string,
  fallback: { title: string; description: string; ogImage?: string }
): Promise<Metadata> {
  try {
    const row = await prisma.seoPage.findUnique({ where: { routePath } });
    if (row) {
      const noindex = row.robots.toLowerCase().includes("noindex");
      const nofollow = row.robots.toLowerCase().includes("nofollow");
      return {
        title: row.title,
        description: row.description,
        keywords: row.keywords ? row.keywords.split(",").map((k) => k.trim()).filter(Boolean) : undefined,
        robots: { index: !noindex, follow: !nofollow },
        alternates: row.canonicalUrl ? { canonical: row.canonicalUrl } : undefined,
        openGraph: {
          title: row.ogTitle || row.title,
          description: row.ogDescription || row.description,
          images: row.ogImage ? [row.ogImage] : undefined,
          type: "website",
        },
        twitter: {
          card: "summary_large_image",
          title: row.ogTitle || row.title,
          description: row.ogDescription || row.description,
          images: row.ogImage ? [row.ogImage] : undefined,
        },
      };
    }
  } catch {
    // fall back to static metadata
  }

  return {
    title: fallback.title,
    description: fallback.description,
    openGraph: {
      title: fallback.title,
      description: fallback.description,
      images: fallback.ogImage ? [fallback.ogImage] : undefined,
    },
  };
}

export async function getSeoJsonLd(routePath: string): Promise<Record<string, unknown> | null> {
  try {
    const row = await prisma.seoPage.findUnique({ where: { routePath }, select: { jsonLd: true } });
    if (row?.jsonLd && typeof row.jsonLd === "object" && !Array.isArray(row.jsonLd)) {
      return row.jsonLd as Record<string, unknown>;
    }
  } catch {
    // ignore
  }
  return null;
}

export const STATIC_SECTIONS = {
  homeBenefits: { items: BENEFITS.map((b) => ({ ...b })) },
  aboutOverview: {
    paragraphs: [
      "AML Consumer Care is dedicated to bringing quality, innovative and accessible oral and personal care products to Bangladesh.",
      "Our strategic manufacturing partner, AmLion Malaysia, supports us with over 32 years of expertise, established R&D capabilities and internationally recognised manufacturing standards.",
    ],
    facts: OVERVIEW.facts.map((f) => ({ ...f })),
  },
  aboutMissionVision: { mission: MISSION, vision: VISION },
  aboutBelief: {
    line: BELIEF.line,
    text: BELIEF.text,
    points: BELIEF.points.map((p) => ({ ...p })),
  },
  careerPerks: { items: PERKS.map((p) => ({ ...p })) },
  careerSteps: {
    items: STEPS.map((s) => ({ ...s })),
    benefitItems: [...BENEFIT_ITEMS],
    applyRequirements: [...APPLY_REQUIREMENTS],
  },
};
