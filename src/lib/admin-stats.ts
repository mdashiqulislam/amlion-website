import { prisma } from "./prisma";

export const ADMIN_SECTIONS = [
  "hero-slides",
  "products",
  "categories",
  "news",
  "jobs",
  "team",
  "certifications",
  "genuine-checks",
  "faqs",
  "countries",
  "sections",
  "seo",
  "settings",
  "inquiries",
  "applications",
  "users",
  "audit-logs",
] as const;

export type AdminSection = (typeof ADMIN_SECTIONS)[number];
export type AdminTabKey = "overview" | AdminSection;

export function isAdminSection(value: string): value is AdminSection {
  return (ADMIN_SECTIONS as readonly string[]).includes(value);
}

export async function getAdminStats() {
  const [products, news, jobs, team, slides, newInquiries, newApplications, users, seoPages, auditLogs] = await Promise.all([
    prisma.product.count().catch(() => 0),
    prisma.newsPost.count().catch(() => 0),
    prisma.job.count().catch(() => 0),
    prisma.teamMember.count().catch(() => 0),
    prisma.heroSlide.count().catch(() => 0),
    prisma.contactInquiry.count({ where: { status: "new" } }).catch(() => 0),
    prisma.jobApplication.count({ where: { status: "new" } }).catch(() => 0),
    prisma.cmsUser.count().catch(() => 0),
    prisma.seoPage.count().catch(() => 0),
    prisma.auditLog.count().catch(() => 0),
  ]);

  return { products, news, jobs, team, slides, newInquiries, newApplications, users, seoPages, auditLogs };
}
