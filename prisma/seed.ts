import { PrismaClient } from "@prisma/client";
import crypto from "crypto";
import { BELIEF, MISSION, OVERVIEW, TEAM, VISION } from "../src/data/about";
import { APPLY_REQUIREMENTS, BENEFIT_ITEMS, JOBS, PERKS, STEPS } from "../src/data/careers";
import { BENEFITS, CATEGORIES, FAQS, GENUINE_CHECKS, NEWS, PRODUCTS, TRUST_CARDS, TRUST_FEATURED } from "../src/data/consumer";
import { CONTACT, COUNTRIES, HQ, NAV_LINKS } from "../src/data/content";
import { COVERS, POSTS } from "../src/data/news";

const prisma = new PrismaClient();

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

const FEATURED_PRODUCT_SLUGS = new Set([
  "ziya-advanced-whitening-toothpaste",
  "ziya-sensitive-care-toothpaste",
  "ziya-cooling-menthol-oral-spray",
  "syawo-body-wash-rich-moisturizing",
  "ziya-intensive-care-olive-oil",
  "syawo-body-mist-sensual",
  "ziya-original-petroleum-jelly",
  "ziya-enamel-repair-toothpaste",
]);

const HERO_SLIDES = [
  {
    imageUrl: "/hero/banner-main-hd.webp",
    bgColor: "#0B4A1C",
    isMainCopy: true,
    headline: "Malaysian Expertise.\nTrusted Care\nfor Bangladesh.",
    subheadline: "Supported by AmLion Malaysia, our strategic manufacturing partner, AML brings quality, innovation and trusted everyday care to families across Bangladesh.",
    ctaLabel: "Explore Products",
    ctaHref: "#products",
    alt: "The full ZIYA and SYAWO range, from body mists and body washes to petroleum jelly, olive oil, toothpaste and oral spray, lined up on a green ledge among falling leaves",
  },
  {
    imageUrl: "/hero/banner-1-hd.webp",
    bgColor: "#7C84A8",
    isMainCopy: false,
    mobileBrand: "ZIYA · Toothpaste",
    mobileTitle: "Whitening+ Advanced",
    mobileLine: "For a brighter, whiter smile.",
    alt: "ZIYA Whitening+ Advanced toothpaste: a brighter, whiter smile. Halal certified, made in Malaysia",
  },
  {
    imageUrl: "/hero/banner-2-hd.webp",
    bgColor: "#CBA09C",
    isMainCopy: false,
    mobileBrand: "ZIYA · Toothpaste",
    mobileTitle: "Sensitive+ Care",
    mobileLine: "Gentle care for sensitive teeth.",
    alt: "ZIYA Sensitive+ Care toothpaste: perfect care for sensitive teeth. Halal certified, made in Malaysia",
  },
  {
    imageUrl: "/hero/banner-3-hd.webp",
    bgColor: "#CDE3E7",
    isMainCopy: false,
    mobileBrand: "ZIYA · Toothpaste",
    mobileTitle: "Everyday family care",
    mobileLine: "Enamel Repair, Radiant Fresh and Natural Clean.",
    alt: "ZIYA regular toothpaste for everyday family care, in Enamel Repair, Radiant Fresh and Natural Clean. Halal certified, made in Malaysia",
  },
  {
    imageUrl: "/hero/banner-4-hd.webp",
    bgColor: "#DCE0D5",
    isMainCopy: false,
    mobileBrand: "ZIYA · Oral spray",
    mobileTitle: "ZIYA Oral Spray",
    mobileLine: "Cooling Menthol, Honey Fresh and Kids.",
    alt: "ZIYA Oral Spray in Cooling Menthol, Honey Fresh and Kids: a fresh feeling for your mouth. Halal certified, made in Malaysia",
  },
  {
    imageUrl: "/hero/banner-5-hd.webp",
    bgColor: "#E2D1BC",
    isMainCopy: false,
    mobileBrand: "ZIYA · Olive oil",
    mobileTitle: "Premium Spanish Olive Oil",
    mobileLine: "Softness for face, body and hair.",
    alt: "ZIYA Premium Spanish Olive Oil for face, body and hair: softness in every drop. Halal certified, made in Malaysia",
  },
  {
    imageUrl: "/hero/banner-6-hd.webp",
    bgColor: "#E8DDD5",
    isMainCopy: false,
    mobileBrand: "SYAWO · Body wash",
    mobileTitle: "SYAWO Body Wash",
    mobileLine: "Cleanse. Nourish. Refresh.",
    alt: "SYAWO Body Wash in four Korean-inspired scents: cleanse, nourish, refresh. Halal certified, made in Malaysia",
  },
  {
    imageUrl: "/hero/banner-7-hd.webp",
    bgColor: "#E3C8B6",
    isMainCopy: false,
    mobileBrand: "SYAWO · Body mist",
    mobileTitle: "SYAWO Body Mist",
    mobileLine: "New vibes, different personality.",
    alt: "SYAWO Body Mist in four scents: new vibes, different personality. Halal certified, made in Malaysia",
  },
];

async function main() {
  console.log("Seeding AML CMS MySQL database...");

  // 1. Admin User
  const adminEmail = process.env.CMS_ADMIN_EMAIL || "admin@aml.com.bd";
  const adminName = process.env.CMS_ADMIN_NAME || "AML Admin";
  const adminPassword = process.env.CMS_ADMIN_PASSWORD || "ChangeMe!StrongPassword123";

  await prisma.cmsUser.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash: hashPassword(adminPassword),
      role: "admin",
      isActive: true,
    },
  });

  // 2. Site Settings
  const settings: Record<string, unknown> = {
    contact: CONTACT,
    nav_links: NAV_LINKS,
    hq: HQ,
    footer: {
      tagline: "AML Consumer Care – supported by AmLion Malaysia as its strategic manufacturing partner",
      credit: "Design & Developed by Opseek agency",
    },
    whatsapp: {
      href: "/contact",
      label: "Ask us",
    },
  };

  for (const [key, value] of Object.entries(settings)) {
    await prisma.siteSetting.upsert({
      where: { key },
      update: {},
      create: { key, value: value as object },
    });
  }

  // 3. Hero Slides
  const existingSlides = await prisma.heroSlide.count();
  if (existingSlides === 0) {
    for (let i = 0; i < HERO_SLIDES.length; i++) {
      await prisma.heroSlide.create({
        data: { ...HERO_SLIDES[i], sortOrder: i, isActive: true },
      });
    }
  }

  // 4. Product Categories & Products
  const catMap = new Map<string, number>();
  for (let i = 0; i < CATEGORIES.length; i++) {
    const name = CATEGORIES[i];
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const cat = await prisma.productCategory.upsert({
      where: { slug },
      update: { name, sortOrder: i },
      create: { name, slug, sortOrder: i, isActive: true },
    });
    catMap.set(name, cat.id);
  }

  for (let i = 0; i < PRODUCTS.length; i++) {
    const p = PRODUCTS[i];
    const categoryId = catMap.get(p.category)!;
    await prisma.product.upsert({
      where: { slug: p.id },
      update: {},
      create: {
        slug: p.id,
        name: p.name,
        categoryId,
        brand: p.brand,
        variant: p.variant,
        size: p.size,
        imageUrl: `/products/${p.image}.webp`,
        details: p.details,
        isFeatured: FEATURED_PRODUCT_SLUGS.has(p.id),
        sortOrder: i,
        isActive: true,
      },
    });
  }

  // 5. News & Events Posts
  for (let i = 0; i < NEWS.length; i++) {
    const n = NEWS[i];
    const cover = COVERS[n.cover];
    const post = POSTS.find((p) => p.slug === n.id);
    await prisma.newsPost.upsert({
      where: { slug: n.id },
      update: {},
      create: {
        slug: n.id,
        kind: n.kind,
        whenLabel: n.when,
        title: n.title,
        summary: n.summary,
        coverImage: cover.src,
        coverAlt: cover.alt,
        coverPos: cover.pos,
        author: post?.author ?? "AML Consumer Care Ltd",
        tags: post?.tags ?? [],
        bodyBlocks: (post?.body ?? []) as object,
        isLinked: !n.unlinked && Boolean(post),
        status: "published",
        publishedAt: new Date(),
        sortOrder: i,
      },
    });
  }

  // 6. Jobs
  for (let i = 0; i < JOBS.length; i++) {
    const j = JOBS[i];
    await prisma.job.upsert({
      where: { slug: j.slug },
      update: {},
      create: {
        slug: j.slug,
        title: j.title,
        department: j.dept,
        location: j.location,
        employmentType: j.type,
        workMode: j.mode,
        experience: j.experience,
        salary: j.salary ?? null,
        education: j.education,
        postedLabel: j.posted,
        deadline: j.deadline,
        summary: j.summary,
        about: j.about,
        responsibilities: j.does,
        requirements: j.needs,
        isActive: true,
        sortOrder: i,
      },
    });
  }

  // 7. Team Members
  const existingTeam = await prisma.teamMember.count();
  if (existingTeam === 0) {
    for (let i = 0; i < TEAM.length; i++) {
      const m = TEAM[i];
      await prisma.teamMember.create({
        data: {
          name: m.name,
          role: m.role,
          photoUrl: m.photo ?? null,
          sortOrder: i,
          isActive: true,
        },
      });
    }
  }

  // 8. Certifications
  const existingCerts = await prisma.certification.count();
  if (existingCerts === 0) {
    await prisma.certification.create({
      data: {
        title: TRUST_FEATURED.title,
        plainText: TRUST_FEATURED.text,
        note: TRUST_FEATURED.note,
        logoUrl: `/certs/${TRUST_FEATURED.logo}.png`,
        width: TRUST_FEATURED.w,
        height: TRUST_FEATURED.h,
        isFeatured: true,
        sortOrder: 0,
        isActive: true,
      },
    });
    for (let i = 0; i < TRUST_CARDS.length; i++) {
      const c = TRUST_CARDS[i];
      await prisma.certification.create({
        data: {
          title: c.title,
          plainText: c.plain,
          logoUrl: `/certs/${c.logo}.png`,
          width: c.w,
          height: c.h,
          isFeatured: false,
          sortOrder: i + 1,
          isActive: true,
        },
      });
    }
  }

  // 9. Genuine Checks
  const existingChecks = await prisma.genuineCheck.count();
  if (existingChecks === 0) {
    for (let i = 0; i < GENUINE_CHECKS.length; i++) {
      const g = GENUINE_CHECKS[i];
      await prisma.genuineCheck.create({
        data: {
          title: g.title,
          text: g.text,
          spotX: g.spot?.x ?? null,
          spotY: g.spot?.y ?? null,
          spotZoom: g.spot?.zoom ?? null,
          sortOrder: i,
          isActive: true,
        },
      });
    }
  }

  // 10. FAQs
  const existingFaqs = await prisma.faq.count();
  if (existingFaqs === 0) {
    for (let i = 0; i < FAQS.length; i++) {
      await prisma.faq.create({
        data: {
          question: FAQS[i].q,
          answer: FAQS[i].a,
          sortOrder: i,
          isActive: true,
        },
      });
    }
  }

  // 11. Export Countries
  for (let i = 0; i < COUNTRIES.length; i++) {
    const c = COUNTRIES[i];
    await prisma.exportCountry.upsert({
      where: { isoCode: c.code },
      update: {},
      create: {
        name: c.name,
        isoCode: c.code,
        lat: c.lat,
        lon: c.lon,
        sortOrder: i,
        isActive: true,
      },
    });
  }

  // 12. Page Sections (structured JSON content for fixed-design blocks)
  const sections: { pageSlug: string; sectionKey: string; content: unknown }[] = [
    {
      pageSlug: "home",
      sectionKey: "story",
      content: {
        headingPrefix: "Trusted care,",
        headingSoft: "better life.",
        ledeStrong: "AML Consumer Care Ltd.",
        ledeRest: " is a Bangladesh-based consumer care company offering quality oral and personal care products. Supported by AmLion Malaysia, our strategic manufacturing partner, we leverage over 32 years of manufacturing experience, R&D capabilities and internationally recognised quality standards.",
        factoryImage: "/about/factory.webp",
        factoryBadge: "AMLION Group, Malaysia",
        yearsStat: 32,
        yearsLabel: "Years of AMLION Group experience in manufacturing Oral & Personal Care Products.",
        madeTitle: "Made in Malaysia",
        madeText: "Products are made by AMLION Group,Malaysia for AML Consumer Care Ltd. Bangladesh.",
        countriesStat: 30,
        countriesLabel: "Countries across 5 continents use products made by AMLION.",
        rdTitle: "Advanced R&D",
        rdItems: [
          "Quality formulas made for everyday use",
          "Checked against international standards",
          "Always researching better products",
        ],
      },
    },
    {
      pageSlug: "home",
      sectionKey: "plant",
      content: {
        headingPrefix: "Manufacturing facilities of ",
        headingAccent: "AmLion Malaysia.",
        body: "Every tube and bottle is made by AMLION in Malaysia, with modern equipment and strict quality rules, so what reaches you is the same every time.",
        stats: ["Made in Malaysia", "HALAL", "ISO Certified"],
        photos: [
          { src: "/factory/qc.webp", caption: "Quality check", alt: "A technician in a hairnet, mask and gloves inspecting a toothpaste tube beside the filling line" },
          { src: "/factory/filling-line.webp", caption: "Filling line", alt: "Cherry blossom body wash bottles moving along a stainless steel conveyor, checked by a technician" },
          { src: "/factory/packing.webp", caption: "Packing", alt: "A worker sealing branded cartons in the packing area of the warehouse" },
        ],
        proofBadges: ["Halal · JAKIM", "ISO 9001:2015"],
      },
    },
    {
      pageSlug: "home",
      sectionKey: "benefits",
      content: {
        items: BENEFITS,
      },
    },
    {
      pageSlug: "about",
      sectionKey: "hero",
      content: {
        headingPrefix: "Built on Smiles. ",
        headingAccent: "Grown With Care.",
        lede: "Supported by AMLION Group Malaysia, AML Consumer Care Ltd. brings over 32 years of global oral and personal care expertise to Bangladesh, with HALAL-certified quality you can trust.",
        photoA: "/factory/packing.webp",
        photoB: "/factory/filling-line.webp",
      },
    },
    {
      pageSlug: "about",
      sectionKey: "overview",
      content: {
        paragraphs: [
          "AML Consumer Care is dedicated to bringing quality, innovative and accessible oral and personal care products to Bangladesh.",
          "Our strategic manufacturing partner, AmLion Malaysia, supports us with over 32 years of expertise, established R&D capabilities and internationally recognised manufacturing standards.",
        ],
        facts: OVERVIEW.facts,
      },
    },
    {
      pageSlug: "about",
      sectionKey: "mission_vision",
      content: {
        mission: MISSION,
        vision: VISION,
      },
    },
    {
      pageSlug: "about",
      sectionKey: "belief",
      content: BELIEF,
    },
    {
      pageSlug: "career",
      sectionKey: "hero",
      content: {
        headingPrefix: "Your Next Chapter ",
        headingAccent: "Starts Here.",
        lede: "Join AML Consumer Care and be part of our journey in bringing trusted consumer brands to households across Bangladesh.",
        photoA: "/factory/qc.webp",
        photoB: "/factory/packing.webp",
      },
    },
    {
      pageSlug: "career",
      sectionKey: "perks",
      content: {
        items: PERKS,
      },
    },
    {
      pageSlug: "career",
      sectionKey: "steps",
      content: {
        items: STEPS,
        benefitItems: BENEFIT_ITEMS,
        applyRequirements: APPLY_REQUIREMENTS,
      },
    },
  ];

  for (const s of sections) {
    await prisma.pageSection.upsert({
      where: { pageSlug_sectionKey: { pageSlug: s.pageSlug, sectionKey: s.sectionKey } },
      update: {},
      create: {
        pageSlug: s.pageSlug,
        sectionKey: s.sectionKey,
        content: s.content as object,
      },
    });
  }

  // 13. Dynamic SEO Pages
  const seoPages = [
    {
      routePath: "/",
      pageName: "Home",
      title: "AML Consumer Care Ltd",
      description: "AML Consumer Care Ltd. is a Bangladesh-based consumer care company offering quality oral and personal care products, supported by AmLion Malaysia, our strategic manufacturing partner.",
      keywords: "AML Consumer Care, Ziya toothpaste, SYAWO body wash, Halal oral care Bangladesh, AmLion Malaysia",
      ogTitle: "AML Consumer Care Ltd",
      ogDescription: "Malaysian Expertise. Trusted Care for Bangladesh. AML Consumer Care is supported by AmLion Malaysia, our strategic manufacturing partner.",
      ogImage: "/opengraph-image.jpg",
      robots: "index, follow",
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "AML Consumer Care Ltd",
        email: CONTACT.email,
        telephone: CONTACT.phone,
        address: {
          "@type": "PostalAddress",
          streetAddress: CONTACT.address.join(", "),
          addressLocality: "Dhaka",
          addressCountry: "BD",
        },
      },
    },
    {
      routePath: "/about",
      pageName: "About",
      title: "About | AML Consumer Care Ltd",
      description: "AML Consumer Care Ltd. brings quality, innovative and accessible oral and personal care products to Bangladesh, supported by AmLion Malaysia, our strategic manufacturing partner.",
      keywords: "About AML Consumer Care, AmLion Malaysia, Halal oral care, leadership team",
      ogImage: "/opengraph-image.jpg",
      robots: "index, follow",
    },
    {
      routePath: "/products",
      pageName: "Products",
      title: "Products | AML Consumer Care Ltd",
      description: "Explore our growing portfolio of oral and personal care products through our brands, ZIYA and SYAWO.",
      keywords: "Ziya toothpaste, Ziya oral spray, Ziya olive oil, SYAWO body wash, SYAWO body mist",
      ogImage: "/opengraph-image.jpg",
      robots: "index, follow",
    },
    {
      routePath: "/career",
      pageName: "Careers",
      title: "Careers | AML Consumer Care Ltd",
      description: "Join AML Consumer Care and be part of our journey in bringing trusted consumer brands to households across Bangladesh. Search open roles and apply online.",
      keywords: "AML careers, FMCG jobs Bangladesh, sales jobs Dhaka",
      ogImage: "/opengraph-image.jpg",
      robots: "index, follow",
    },
    {
      routePath: "/career/apply",
      pageName: "Submit CV",
      title: "Submit your CV | Careers | AML Consumer Care Ltd",
      description: "Send a general application to the AML Consumer Care Ltd recruitment team.",
      ogImage: "/opengraph-image.jpg",
      robots: "index, follow",
    },
    {
      routePath: "/career/privacy",
      pageName: "Recruitment Privacy",
      title: "Recruitment privacy notice | AML Consumer Care Ltd",
      description: "How AML Consumer Care Ltd uses the details candidates send when applying.",
      robots: "index, follow",
    },
    {
      routePath: "/contact",
      pageName: "Contact Us",
      title: "Contact us | AML Consumer Care Ltd",
      description: "Contact AML Consumer Care Ltd for product information, availability, consumer enquiries and retail or distribution opportunities.",
      keywords: "Contact AML Consumer Care, Banani Dhaka office, distributor enquiry",
      ogImage: "/opengraph-image.jpg",
      robots: "index, follow",
    },
  ];

  for (const seo of seoPages) {
    await prisma.seoPage.upsert({
      where: { routePath: seo.routePath },
      update: {},
      create: {
        routePath: seo.routePath,
        pageName: seo.pageName,
        title: seo.title,
        description: seo.description,
        keywords: seo.keywords ?? null,
        ogTitle: seo.ogTitle ?? null,
        ogDescription: seo.ogDescription ?? null,
        ogImage: seo.ogImage ?? null,
        robots: seo.robots,
        jsonLd: seo.jsonLd ? (seo.jsonLd as object) : undefined,
      },
    });
  }

  console.log("Seed complete! Admin email:", adminEmail);
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
