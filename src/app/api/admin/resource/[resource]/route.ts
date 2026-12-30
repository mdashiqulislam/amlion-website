import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getRequestMeta, logAuditEvent } from "@/lib/audit";
import { requireAdminApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canAccessResource } from "@/lib/rbac";

function revalidatePublicSite() {
  revalidatePath("/", "layout");
  revalidatePath("/about");
  revalidatePath("/products");
  revalidatePath("/career");
  revalidatePath("/contact");
  revalidatePath("/news/[slug]", "page");
  revalidatePath("/career/[slug]", "page");
}

function asInt(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

function asBool(v: unknown, fallback = true): boolean {
  if (typeof v === "boolean") return v;
  if (v === "true" || v === 1) return true;
  if (v === "false" || v === 0) return false;
  return fallback;
}

function asString(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v.trim() : fallback;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  const admin = await requireAdminApi();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { resource } = await params;
  if (!canAccessResource(admin, resource, "GET")) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }

  try {
    switch (resource) {
      case "hero-slides":
        return NextResponse.json({ items: await prisma.heroSlide.findMany({ orderBy: { sortOrder: "asc" } }) });
      case "categories":
        return NextResponse.json({ items: await prisma.productCategory.findMany({ orderBy: { sortOrder: "asc" } }) });
      case "products":
        return NextResponse.json({
          items: await prisma.product.findMany({ include: { category: true }, orderBy: { sortOrder: "asc" } }),
          categories: await prisma.productCategory.findMany({ orderBy: { sortOrder: "asc" } }),
        });
      case "news":
        return NextResponse.json({ items: await prisma.newsPost.findMany({ orderBy: { sortOrder: "asc" } }) });
      case "jobs":
        return NextResponse.json({ items: await prisma.job.findMany({ orderBy: { sortOrder: "asc" } }) });
      case "team":
        return NextResponse.json({ items: await prisma.teamMember.findMany({ orderBy: { sortOrder: "asc" } }) });
      case "certifications":
        return NextResponse.json({ items: await prisma.certification.findMany({ orderBy: { sortOrder: "asc" } }) });
      case "genuine-checks":
        return NextResponse.json({ items: await prisma.genuineCheck.findMany({ orderBy: { sortOrder: "asc" } }) });
      case "faqs":
        return NextResponse.json({ items: await prisma.faq.findMany({ orderBy: { sortOrder: "asc" } }) });
      case "countries":
        return NextResponse.json({ items: await prisma.exportCountry.findMany({ orderBy: { sortOrder: "asc" } }) });
      case "sections":
        return NextResponse.json({ items: await prisma.pageSection.findMany({ orderBy: [{ pageSlug: "asc" }, { sectionKey: "asc" }] }) });
      case "seo":
        return NextResponse.json({ items: await prisma.seoPage.findMany({ orderBy: { routePath: "asc" } }) });
      case "settings":
        return NextResponse.json({ items: await prisma.siteSetting.findMany({ orderBy: { key: "asc" } }) });
      case "inquiries":
        return NextResponse.json({ items: await prisma.contactInquiry.findMany({ orderBy: { createdAt: "desc" } }) });
      case "applications":
        return NextResponse.json({
          items: await prisma.jobApplication.findMany({
            include: { job: { select: { title: true, slug: true } } },
            orderBy: { createdAt: "desc" },
          }),
        });
      case "media":
        return NextResponse.json({ items: await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } }) });
      default:
        return NextResponse.json({ error: "Unknown resource" }, { status: 404 });
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Database error";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  const admin = await requireAdminApi();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { resource } = await params;
  if (!canAccessResource(admin, resource, "POST")) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  try {
    let created: unknown;
    switch (resource) {
      case "hero-slides":
        created = await prisma.heroSlide.create({
          data: {
            imageUrl: asString(body.imageUrl),
            alt: asString(body.alt),
            bgColor: asString(body.bgColor, "#0B4A1C"),
            isMainCopy: asBool(body.isMainCopy, false),
            headline: asString(body.headline) || null,
            subheadline: asString(body.subheadline) || null,
            ctaLabel: asString(body.ctaLabel) || null,
            ctaHref: asString(body.ctaHref) || null,
            mobileBrand: asString(body.mobileBrand) || null,
            mobileTitle: asString(body.mobileTitle) || null,
            mobileLine: asString(body.mobileLine) || null,
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "categories":
        created = await prisma.productCategory.create({
          data: {
            name: asString(body.name),
            slug: asString(body.slug) || asString(body.name).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "products":
        created = await prisma.product.create({
          data: {
            slug: asString(body.slug) || asString(body.name).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            name: asString(body.name),
            categoryId: asInt(body.categoryId),
            brand: asString(body.brand, "Ziya"),
            variant: asString(body.variant),
            size: asString(body.size),
            imageUrl: asString(body.imageUrl),
            details: Array.isArray(body.details) ? body.details : [],
            isFeatured: asBool(body.isFeatured, false),
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "news":
        created = await prisma.newsPost.create({
          data: {
            slug: asString(body.slug) || asString(body.title).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            kind: asString(body.kind, "News"),
            whenLabel: asString(body.whenLabel, "Coming soon"),
            title: asString(body.title),
            summary: asString(body.summary),
            coverImage: asString(body.coverImage, "/news/arrival.webp"),
            coverAlt: asString(body.coverAlt),
            coverPos: asString(body.coverPos, "50% 50%"),
            author: asString(body.author) || null,
            tags: Array.isArray(body.tags) ? body.tags : [],
            bodyBlocks: Array.isArray(body.bodyBlocks) ? body.bodyBlocks : [],
            isLinked: asBool(body.isLinked, true),
            status: asString(body.status, "published"),
            publishedAt: new Date(),
            sortOrder: asInt(body.sortOrder),
          },
        });
        break;
      case "jobs":
        created = await prisma.job.create({
          data: {
            slug: asString(body.slug) || asString(body.title).toLowerCase().replace(/[^a-z0-9]+/g, "-"),
            title: asString(body.title),
            department: asString(body.department, "Sales"),
            location: asString(body.location, "Bangladesh"),
            employmentType: asString(body.employmentType, "Full-time"),
            workMode: asString(body.workMode, "On site"),
            experience: asString(body.experience),
            salary: asString(body.salary) || null,
            education: asString(body.education),
            postedLabel: asString(body.postedLabel),
            deadline: asString(body.deadline),
            summary: asString(body.summary),
            about: asString(body.about),
            responsibilities: Array.isArray(body.responsibilities) ? body.responsibilities : [],
            requirements: Array.isArray(body.requirements) ? body.requirements : [],
            isActive: asBool(body.isActive, true),
            sortOrder: asInt(body.sortOrder),
          },
        });
        break;
      case "team":
        created = await prisma.teamMember.create({
          data: {
            name: asString(body.name),
            role: asString(body.role),
            photoUrl: asString(body.photoUrl) || null,
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "certifications":
        created = await prisma.certification.create({
          data: {
            title: asString(body.title),
            plainText: asString(body.plainText),
            note: asString(body.note) || null,
            logoUrl: asString(body.logoUrl),
            width: asInt(body.width, 353),
            height: asInt(body.height, 352),
            isFeatured: asBool(body.isFeatured, false),
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "genuine-checks":
        created = await prisma.genuineCheck.create({
          data: {
            title: asString(body.title),
            text: asString(body.text),
            spotX: body.spotX !== null && body.spotX !== "" && body.spotX !== undefined ? Number(body.spotX) : null,
            spotY: body.spotY !== null && body.spotY !== "" && body.spotY !== undefined ? Number(body.spotY) : null,
            spotZoom: body.spotZoom !== null && body.spotZoom !== "" && body.spotZoom !== undefined ? asInt(body.spotZoom) : null,
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "faqs":
        created = await prisma.faq.create({
          data: {
            question: asString(body.question),
            answer: asString(body.answer),
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "countries":
        created = await prisma.exportCountry.create({
          data: {
            name: asString(body.name),
            isoCode: asString(body.isoCode).toUpperCase(),
            lat: Number(body.lat) || 0,
            lon: Number(body.lon) || 0,
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "seo":
        created = await prisma.seoPage.create({
          data: {
            routePath: asString(body.routePath).startsWith("/") ? asString(body.routePath) : `/${asString(body.routePath)}`,
            pageName: asString(body.pageName),
            title: asString(body.title),
            description: asString(body.description),
            keywords: asString(body.keywords) || null,
            ogTitle: asString(body.ogTitle) || null,
            ogDescription: asString(body.ogDescription) || null,
            ogImage: asString(body.ogImage) || null,
            canonicalUrl: asString(body.canonicalUrl) || null,
            robots: asString(body.robots, "index, follow"),
            jsonLd: body.jsonLd ? (body.jsonLd as object) : undefined,
          },
        });
        break;
      default:
        return NextResponse.json({ error: "Create not supported for this resource" }, { status: 400 });
    }

    revalidatePublicSite();
    const rec = created as Record<string, unknown> | null;
    await logAuditEvent({
      actor: admin,
      action: "CREATE",
      resource,
      entityId: rec?.id !== undefined ? String(rec.id) : null,
      summary: `Created ${resource}: ${String(rec?.title || rec?.name || rec?.pageName || rec?.routePath || rec?.question || rec?.id || "")}`,
      after: created,
      ...getRequestMeta(req),
    });
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Create failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  const admin = await requireAdminApi();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { resource } = await params;
  if (!canAccessResource(admin, resource, "PUT")) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = asInt(body.id);

  try {
    let updated: unknown;
    switch (resource) {
      case "hero-slides":
        updated = await prisma.heroSlide.update({
          where: { id },
          data: {
            imageUrl: asString(body.imageUrl),
            alt: asString(body.alt),
            bgColor: asString(body.bgColor, "#0B4A1C"),
            isMainCopy: asBool(body.isMainCopy, false),
            headline: asString(body.headline) || null,
            subheadline: asString(body.subheadline) || null,
            ctaLabel: asString(body.ctaLabel) || null,
            ctaHref: asString(body.ctaHref) || null,
            mobileBrand: asString(body.mobileBrand) || null,
            mobileTitle: asString(body.mobileTitle) || null,
            mobileLine: asString(body.mobileLine) || null,
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "categories":
        updated = await prisma.productCategory.update({
          where: { id },
          data: {
            name: asString(body.name),
            slug: asString(body.slug),
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "products":
        updated = await prisma.product.update({
          where: { id },
          data: {
            slug: asString(body.slug),
            name: asString(body.name),
            categoryId: asInt(body.categoryId),
            brand: asString(body.brand),
            variant: asString(body.variant),
            size: asString(body.size),
            imageUrl: asString(body.imageUrl),
            details: Array.isArray(body.details) ? body.details : [],
            isFeatured: asBool(body.isFeatured, false),
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "news":
        updated = await prisma.newsPost.update({
          where: { id },
          data: {
            slug: asString(body.slug),
            kind: asString(body.kind, "News"),
            whenLabel: asString(body.whenLabel),
            title: asString(body.title),
            summary: asString(body.summary),
            coverImage: asString(body.coverImage),
            coverAlt: asString(body.coverAlt),
            coverPos: asString(body.coverPos, "50% 50%"),
            author: asString(body.author) || null,
            tags: Array.isArray(body.tags) ? body.tags : [],
            bodyBlocks: Array.isArray(body.bodyBlocks) ? body.bodyBlocks : [],
            isLinked: asBool(body.isLinked, true),
            status: asString(body.status, "published"),
            sortOrder: asInt(body.sortOrder),
          },
        });
        break;
      case "jobs":
        updated = await prisma.job.update({
          where: { id },
          data: {
            slug: asString(body.slug),
            title: asString(body.title),
            department: asString(body.department),
            location: asString(body.location),
            employmentType: asString(body.employmentType),
            workMode: asString(body.workMode),
            experience: asString(body.experience),
            salary: asString(body.salary) || null,
            education: asString(body.education),
            postedLabel: asString(body.postedLabel),
            deadline: asString(body.deadline),
            summary: asString(body.summary),
            about: asString(body.about),
            responsibilities: Array.isArray(body.responsibilities) ? body.responsibilities : [],
            requirements: Array.isArray(body.requirements) ? body.requirements : [],
            isActive: asBool(body.isActive, true),
            sortOrder: asInt(body.sortOrder),
          },
        });
        break;
      case "team":
        updated = await prisma.teamMember.update({
          where: { id },
          data: {
            name: asString(body.name),
            role: asString(body.role),
            photoUrl: asString(body.photoUrl) || null,
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "certifications":
        updated = await prisma.certification.update({
          where: { id },
          data: {
            title: asString(body.title),
            plainText: asString(body.plainText),
            note: asString(body.note) || null,
            logoUrl: asString(body.logoUrl),
            width: asInt(body.width, 353),
            height: asInt(body.height, 352),
            isFeatured: asBool(body.isFeatured, false),
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "genuine-checks":
        updated = await prisma.genuineCheck.update({
          where: { id },
          data: {
            title: asString(body.title),
            text: asString(body.text),
            spotX: body.spotX !== null && body.spotX !== "" && body.spotX !== undefined ? Number(body.spotX) : null,
            spotY: body.spotY !== null && body.spotY !== "" && body.spotY !== undefined ? Number(body.spotY) : null,
            spotZoom: body.spotZoom !== null && body.spotZoom !== "" && body.spotZoom !== undefined ? asInt(body.spotZoom) : null,
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "faqs":
        updated = await prisma.faq.update({
          where: { id },
          data: {
            question: asString(body.question),
            answer: asString(body.answer),
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "countries":
        updated = await prisma.exportCountry.update({
          where: { id },
          data: {
            name: asString(body.name),
            isoCode: asString(body.isoCode).toUpperCase(),
            lat: Number(body.lat) || 0,
            lon: Number(body.lon) || 0,
            sortOrder: asInt(body.sortOrder),
            isActive: asBool(body.isActive, true),
          },
        });
        break;
      case "sections":
        updated = await prisma.pageSection.update({
          where: { id },
          data: { content: body.content as object },
        });
        break;
      case "seo":
        updated = await prisma.seoPage.update({
          where: { id },
          data: {
            routePath: asString(body.routePath).startsWith("/") ? asString(body.routePath) : `/${asString(body.routePath)}`,
            pageName: asString(body.pageName),
            title: asString(body.title),
            description: asString(body.description),
            keywords: asString(body.keywords) || null,
            ogTitle: asString(body.ogTitle) || null,
            ogDescription: asString(body.ogDescription) || null,
            ogImage: asString(body.ogImage) || null,
            canonicalUrl: asString(body.canonicalUrl) || null,
            robots: asString(body.robots, "index, follow"),
            jsonLd: body.jsonLd ? (body.jsonLd as object) : undefined,
          },
        });
        break;
      case "settings":
        updated = await prisma.siteSetting.upsert({
          where: { key: asString(body.key) },
          update: { value: body.value as object },
          create: { key: asString(body.key), value: body.value as object },
        });
        break;
      case "inquiries":
        updated = await prisma.contactInquiry.update({
          where: { id },
          data: {
            status: asString(body.status, "read"),
            adminNote: asString(body.adminNote) || null,
          },
        });
        break;
      case "applications":
        updated = await prisma.jobApplication.update({
          where: { id },
          data: {
            status: asString(body.status, "reviewed"),
            adminNote: asString(body.adminNote) || null,
          },
        });
        break;
      default:
        return NextResponse.json({ error: "Update not supported" }, { status: 400 });
    }

    revalidatePublicSite();
    const rec = updated as Record<string, unknown> | null;
    await logAuditEvent({
      actor: admin,
      action: "UPDATE",
      resource,
      entityId: rec?.id !== undefined ? String(rec.id) : (rec?.key ? String(rec.key) : String(id)),
      summary: `Updated ${resource}: ${String(rec?.title || rec?.name || rec?.pageName || rec?.routePath || rec?.question || rec?.key || id)}`,
      after: updated,
      ...getRequestMeta(req),
    });
    return NextResponse.json({ item: updated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Update failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ resource: string }> }
) {
  const admin = await requireAdminApi();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { resource } = await params;
  if (!canAccessResource(admin, resource, "DELETE")) {
    return NextResponse.json({ error: "Forbidden for your role." }, { status: 403 });
  }
  const id = asInt(req.nextUrl.searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  try {
    switch (resource) {
      case "hero-slides": await prisma.heroSlide.delete({ where: { id } }); break;
      case "categories": await prisma.productCategory.delete({ where: { id } }); break;
      case "products": await prisma.product.delete({ where: { id } }); break;
      case "news": await prisma.newsPost.delete({ where: { id } }); break;
      case "jobs": await prisma.job.delete({ where: { id } }); break;
      case "team": await prisma.teamMember.delete({ where: { id } }); break;
      case "certifications": await prisma.certification.delete({ where: { id } }); break;
      case "genuine-checks": await prisma.genuineCheck.delete({ where: { id } }); break;
      case "faqs": await prisma.faq.delete({ where: { id } }); break;
      case "countries": await prisma.exportCountry.delete({ where: { id } }); break;
      case "seo": await prisma.seoPage.delete({ where: { id } }); break;
      case "inquiries": await prisma.contactInquiry.delete({ where: { id } }); break;
      case "applications": await prisma.jobApplication.delete({ where: { id } }); break;
      case "media": await prisma.mediaAsset.delete({ where: { id } }); break;
      default: return NextResponse.json({ error: "Delete not supported" }, { status: 400 });
    }

    revalidatePublicSite();
    await logAuditEvent({
      actor: admin,
      action: "DELETE",
      resource,
      entityId: id,
      summary: `Deleted ${resource} #${id}`,
      ...getRequestMeta(req),
    });
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Delete failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
