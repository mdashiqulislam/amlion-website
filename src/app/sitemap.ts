import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || "https://aml.com.bd").replace(/\/$/, "");
  const now = new Date();

  const staticRoutes = ["/", "/about", "/products", "/career", "/career/apply", "/career/privacy", "/contact"].map(
    (path) => ({
      url: `${base}${path === "/" ? "" : path}`,
      lastModified: now,
      changeFrequency: path === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : 0.8,
    })
  );

  try {
    const [posts, jobs] = await Promise.all([
      prisma.newsPost.findMany({ where: { status: "published", isLinked: true }, select: { slug: true, updatedAt: true } }),
      prisma.job.findMany({ where: { isActive: true }, select: { slug: true, updatedAt: true } }),
    ]);

    const newsRoutes = posts.map((p) => ({
      url: `${base}/news/${p.slug}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    const jobRoutes = jobs.map((j) => ({
      url: `${base}/career/${j.slug}`,
      lastModified: j.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    return [...staticRoutes, ...newsRoutes, ...jobRoutes];
  } catch {
    return staticRoutes;
  }
}
